export interface IMessageConsumer<TMessage = Record<string, unknown>> {
  receive(): Promise<{ message: TMessage; receiptHandle: string } | null>;
  delete(receiptHandle: string): Promise<void>;
}
