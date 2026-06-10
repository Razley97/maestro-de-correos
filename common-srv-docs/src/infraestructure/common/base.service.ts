export abstract class BaseService {
  private readonly namespace: string;

  constructor() {
    this.namespace = this.constructor.name;
  }

  getNamespace(): string {
    return this.namespace;
  }
}
