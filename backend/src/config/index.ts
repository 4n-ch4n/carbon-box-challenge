import convict from 'convict';
import type { IConvictProps } from './IConvictProps';

const config = convict<IConvictProps>({
  env: {
    doc: 'Execution environment',
    format: ['development', 'production', 'test'],
    default: 'development',
    env: 'NODE_ENV',
  },
  server: {
    port: {
      doc: 'HTTP of the API',
      format: 'port',
      default: 3001,
      env: 'PORT',
    },
    host: {
      doc: 'HTTP server bind host',
      format: String,
      default: '0.0.0.0',
      env: 'HOST',
    },
  },
  database: {
    url: {
      doc: 'PostgreSQL connection string (Prisma format)',
      format: String,
      default: '',
      env: 'DATABASE_URL',
      sensitive: true,
    },
  },
  aws: {
    endpoint: {
      doc: 'LocalStack endpoint. Empty => SDK uses real AWS',
      format: '*',
      default: null,
      nullable: true,
      env: 'AWS_ENDPOINT',
    },
    region: {
      doc: 'AWS region',
      format: String,
      default: 'us-east-1',
      env: 'AWS_REGION',
    },
    accessKeyId: {
      doc: 'Access key (can be any value on LocalStack)',
      format: String,
      default: '',
      env: 'AWS_ACCESS_KEY_ID',
      sensitive: true,
    },
    secretAccessKey: {
      doc: 'Secret key (can be any value on LocalStack)',
      format: String,
      default: '',
      env: 'AWS_SECRET_ACCESS_KEY',
      sensitive: true,
    },
    s3Bucket: {
      doc: 'S3 bucket where uploaded CSVs are stored',
      format: String,
      default: 'carbonbox-uploads',
      env: 'AWS_S3_BUCKET',
    },
    sqsQueueUrl: {
      doc: 'Processing SQS queue URL',
      format: String,
      default: '',
      env: 'AWS_SQS_QUEUE_URL',
    },
  },
  worker: {
    pollIntervalMs: {
      doc: 'Worker polling interval over the SQS queue',
      format: 'nat',
      default: 3000,
      env: 'WORKER_POLL_INTERVAL_MS',
    },
  },
});

config.validate({ allowed: 'strict' });

export default config;
