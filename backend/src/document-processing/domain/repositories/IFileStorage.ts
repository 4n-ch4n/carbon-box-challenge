export interface IFileStorage {
  upload(params: { key: string; body: Buffer; contentType: string }): Promise<string>;
  download(key: string): Promise<Buffer>;
}
