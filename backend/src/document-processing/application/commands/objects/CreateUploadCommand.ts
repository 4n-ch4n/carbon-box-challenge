export class CreateUploadCommand {
  public constructor(
    public readonly fileName: string,
    public readonly fileContent: Buffer,
    public readonly userId: string,
  ) {}
}
