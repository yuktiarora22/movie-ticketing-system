export enum SeatType {
  REGULAR = "REGULAR",
  PREMIUM = "PREMIUM",
  VIP = "VIP",
}

export enum SeatStatus {
  AVAILABLE = "AVAILABLE",
  LOCKED = "LOCKED",
  BOOKED = "BOOKED",
}

export class Seat {
  constructor(
    public readonly id: string,
    public seatNumber: string,
    public row: string,
    public column: number,
    public type: SeatType,
    public screenId: string
  ) {}

  getPrice(): number {
    const basePrices = {
      [SeatType.REGULAR]: 150,
      [SeatType.PREMIUM]: 200,
      [SeatType.VIP]: 300,
    };
    return basePrices[this.type];
  }
}
