export class User {
  constructor(
    public readonly id: string,
    public name: string,
    public email: string,
    public phone: string,
    public passwordHash: string,
    public createdAt: Date = new Date()
  ) {}
}
