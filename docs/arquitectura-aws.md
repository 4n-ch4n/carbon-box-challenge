# Arquitectura de infraestructura AWS (produccion)

Diagrama de referencia de como se desplegaría este sistema en AWS real (mas allá del entorno local con Docker Compose + LocalStack). No esta implementado con Terraform/CDK en este repositorio.

```mermaid
flowchart TB
    subgraph internet[" "]
        USER["Usuario"]
    end

    subgraph vpc["VPC"]
        subgraph public["Subnets publicas (2 AZ)"]
            ALB["Application Load Balancer"]
        end

        subgraph private["Subnets privadas (2 AZ)"]
            subgraph ecs["ECS Fargate (cluster)"]
                API1["API Service\ntask 1"]
                API2["API Service\ntask 2"]
                WRK["Worker Service\ntask (auto-scaling\npor ApproximateNumberOfMessagesVisible)"]
            end

            RDS[("RDS PostgreSQL\nMulti-AZ")]
        end
    end

    S3[("S3 Bucket\nprivado + lifecycle policy")]
    SQS["SQS Queue"]
    DLQ["SQS Dead Letter Queue"]
    CW["CloudWatch\nLogs + Metrics + Alarms"]
    SM["Secrets Manager\ncredenciales RDS"]
    ECR["ECR\nimagenes Docker"]

    USER -->|HTTPS| ALB
    ALB -->|/api/v1/*| API1
    ALB -->|/api/v1/*| API2

    API1 --> RDS
    API2 --> RDS
    API1 -->|PutObject| S3
    API2 -->|PutObject| S3
    API1 -->|SendMessage| SQS
    API2 -->|SendMessage| SQS

    WRK -->|ReceiveMessage / DeleteMessage| SQS
    SQS -.->|tras 3 intentos fallidos| DLQ
    WRK -->|GetObject| S3
    WRK --> RDS

    API1 -.-> SM
    API2 -.-> SM
    WRK -.-> SM

    API1 -.-> CW
    API2 -.-> CW
    WRK -.-> CW
    SQS -.->|ApproximateNumberOfMessagesVisible| CW
    CW -.->|scaling policy| WRK

    ECR -.->|pull image| API1
    ECR -.->|pull image| API2
    ECR -.->|pull image| WRK
```

## Componentes y su rol

| Componente | Rol |
|---|---|
| **ALB** (subnets publicas) | Único punto de entrada HTTPS; enruta a las tasks del API Service. Los Worker Service no reciben trafico HTTP entrante. |
| **ECS Fargate — API Service** | 2+ tasks (alta disponibilidad) detrás del ALB, sin estado — cualquier task puede atender cualquier request. |
| **ECS Fargate — Worker Service** | 1+ tasks, sin ALB delante (no expone HTTP). Auto-scaling basado en `ApproximateNumberOfMessagesVisible` de la cola SQS: si se acumulan mensajes, ECS agrega tasks worker. |
| **RDS PostgreSQL Multi-AZ** | En subnets privadas, sin IP publica. Multi-AZ da failover automatico ante caída de la instancia primaria. |
| **S3** | Bucket privado (sin acceso publico), con lifecycle policy para archivar/borrar CSVs antiguos tras N dias. |
| **SQS + DLQ** | Desacopla API y Worker. La DLQ captura mensajes que fallaron 3 veces, para inspeccion manual sin bloquear la cola principal. |
| **CloudWatch** | Logs centralizados de las 3 tasks (API x2, Worker), metricas de la cola (para el auto-scaling) y alarmas (ej. DLQ con mensajes > 0). |
| **Secrets Manager** | Credenciales de RDS inyectadas como variable de entorno de la task definition en runtime — nunca hardcodeadas ni en variables de entorno planas del repositorio. |
| **ECR** | Registro de las imágenes Docker (la misma imagen del `backend/Dockerfile`, con distinto `CMD` para API vs Worker). |

## Decisiones de este diseño

- **DLQ obligatoria**: sin ella, un mensaje malformado (ej. `uploadId` que ya no existe) reintentaria indefinidamente y consumiría capacidad del worker en un loop de fallos.
