export interface IMessagePublisher<TMessage = Record<string, unknown>> {
  publish(message: TMessage): Promise<void>;
}
