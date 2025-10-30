export class Show {
  constructor(
    public readonly id: string,
    public movieId: string,
    public screenId: string,
    public startTime: Date,
    public endTime: Date,
    public price: number
  ) {}

  isActive(): boolean {
    const now = new Date();
    return now < this.startTime;
  }
}
