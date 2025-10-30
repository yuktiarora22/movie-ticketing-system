export enum BookingStatus {
  PENDING = "PENDING",
  CONFIRMED = "CONFIRMED",
  CANCELLED = "CANCELLED",
  EXPIRED = "EXPIRED",
}

export class Booking {
  constructor(
    public readonly id: string,
    public userId: string,
    public showId: string,
    public seatIds: string[],
    public totalAmount: number,
    public status: BookingStatus,
    public createdAt: Date = new Date(),
    public confirmedAt?: Date
  ) {}

  confirm(): void {
    if (this.status !== BookingStatus.PENDING) {
      throw new Error("Can only confirm pending bookings");
    }
    this.status = BookingStatus.CONFIRMED;
    this.confirmedAt = new Date();
  }

  cancel(): void {
    if (this.status === BookingStatus.CANCELLED) {
      throw new Error("Booking already cancelled");
    }
    this.status = BookingStatus.CANCELLED;
  }
}
