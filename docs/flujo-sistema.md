# Flujo del sistema

Diagrama de secuencia de los 11 pasos descritos en el enunciado: subida sincrona (1-5), procesamiento asincrono (6-9) y consulta de resultados por polling (10-11).

```mermaid
sequenceDiagram
    actor U as Usuario
    participant FE as Frontend (Next.js)
    participant API as Backend API (Fastify)
    participant S3 as S3 / LocalStack
    participant DB as PostgreSQL
    participant SQS as SQS / LocalStack
    participant W as Worker

    Note over U,DB: Fase 1 — Subida (sincrona)
    U->>FE: Selecciona/arrastra un CSV
    FE->>API: POST /api/v1/uploads (multipart)
    API->>S3: upload(fileBuffer)
    API->>DB: INSERT Upload (status=PENDING)
    API->>SQS: publish(ProcessFileCommand{uploadId})
    API-->>FE: 201 { id, status: PENDING, fileName, createdAt }
    FE-->>U: Redirige a /uploads/:id

    Note over SQS,DB: Fase 2 — Procesamiento (asincrono)
    W->>SQS: receive() [long polling]
    SQS-->>W: ProcessFileCommand{uploadId}
    W->>DB: UPDATE Upload (status=PROCESSING)
    W->>S3: download(fileUrl)
    W->>W: CsvParserService.parse() + validaciones por fila
    W->>DB: createMany(ActivityData validas)
    W->>DB: UPDATE Upload (status=COMPLETED|FAILED, totalRows, processedRows, failedRows)
    W->>SQS: delete(receiptHandle)

    Note over FE,API: Fase 3 — Consulta de resultados (polling)
    loop Cada 3s mientras status = PROCESSING
        FE->>API: GET /api/v1/uploads/:id
        API->>DB: findById(id)
        API-->>FE: { status, processedRows, totalRows, ... }
    end
    FE->>API: GET /api/v1/uploads/:id/results (cuando status = COMPLETED)
    API->>DB: findByUploadId(id)
    API-->>FE: { data: ActivityData[] }
    FE-->>U: Tabla de resultados
```

## Manejo de fallos

- Si el worker falla procesando un mensaje (excepcion, CSV totalmente invalido), **no** se llama a `consumer.delete()` — el mensaje vuelve a quedar visible en la cola tras el `VisibilityTimeout` y SQS lo reintrega.
- Tras 3 intentos fallidos (`maxReceiveCount` configurado en `docker/localstack/init-aws.sh`), el mensaje cae automaticamente a la Dead Letter Queue (`document-processing-dlq`), evitando que un mensaje "envenenado" bloquee la cola indefinidamente.
- Filas individuales invalidas dentro de un CSV (amount no numerico, fecha invalida, etc.) no fallan el Upload completo: se cuentan en `failedRows` y el resto del archivo se procesa normalmente.
