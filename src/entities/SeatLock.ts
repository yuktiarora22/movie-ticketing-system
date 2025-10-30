export class SeatLock {
  constructor(
    public readonly id: string,
    public showId: string,
    public seatIds: string[],
    public userId: string,
    public lockedAt: Date,
    public expiresAt: Date
  ) {}

  isExpired(): boolean {
    return new Date() > this.expiresAt;
  }

  getRemainingTime(): number {
    return Math.max(0, this.expiresAt.getTime() - Date.now());
  }
}
