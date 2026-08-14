#!/bin/bash
# Se ejecuta automaticamente cuando LocalStack esta listo (hook ready.d).
# Crea la infraestructura AWS que el sistema espera encontrar: un bucket S3,
# una cola SQS principal y su Dead Letter Queue.
set -euo pipefail

BUCKET_NAME="carbonbox-uploads"
QUEUE_NAME="document-processing-queue"
DLQ_NAME="document-processing-dlq"
REGION="us-east-1"

echo "[init-aws] Creando bucket S3: ${BUCKET_NAME}"
awslocal s3 mb "s3://${BUCKET_NAME}" --region "${REGION}"

echo "[init-aws] Creando Dead Letter Queue: ${DLQ_NAME}"
awslocal sqs create-queue --queue-name "${DLQ_NAME}" --region "${REGION}"

DLQ_ARN=$(awslocal sqs get-queue-attributes \
  --queue-url "http://localhost:4566/000000000000/${DLQ_NAME}" \
  --attribute-names QueueArn \
  --region "${REGION}" \
  --query 'Attributes.QueueArn' \
  --output text)

echo "[init-aws] Creando cola principal: ${QUEUE_NAME} (DLQ tras 3 intentos)"
awslocal sqs create-queue \
  --queue-name "${QUEUE_NAME}" \
  --region "${REGION}" \
  --attributes "{\"VisibilityTimeout\":\"60\",\"RedrivePolicy\":\"{\\\"deadLetterTargetArn\\\":\\\"${DLQ_ARN}\\\",\\\"maxReceiveCount\\\":\\\"3\\\"}\"}"

echo "[init-aws] Infraestructura AWS local lista."
