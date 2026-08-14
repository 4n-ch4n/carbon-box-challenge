export interface IConvictProps {
  env: 'development' | 'production' | 'test';
  server: {
    port: number;
    host: string;
  };
  database: {
    url: string;
  };
  aws: {
    endpoint: string | null;
    region: string;
    accessKeyId: string;
    secretAccessKey: string;
    s3Bucket: string;
    sqsQueueUrl: string;
  };
  worker: {
    pollIntervalMs: number;
  };
}
