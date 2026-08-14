export abstract class AggregateRoot<Id extends string = string> {
  public readonly id: Id;

  private readonly _domainEvents: unknown[] = [];

  protected constructor(id: Id) {
    this.id = id;
  }

  public get domainEvents(): ReadonlyArray<unknown> {
    return this._domainEvents;
  }

  protected addDomainEvent(event: unknown): void {
    this._domainEvents.push(event);
  }

  public clearDomainEvents(): void {
    this._domainEvents.length = 0;
  }

  public equals(other: AggregateRoot<Id> | null | undefined): boolean {
    if (other === null || other === undefined) {
      return false;
    }

    return this.id === other.id;
  }
}
