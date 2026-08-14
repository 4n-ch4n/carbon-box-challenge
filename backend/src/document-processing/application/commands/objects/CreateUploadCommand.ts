export interface CreateUploadCommand {
  fileName: string;
  fileContent: Buffer;
  userId: string;
}
