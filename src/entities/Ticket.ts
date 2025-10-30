export class Ticket {
  constructor(
    public readonly id: string,
    public bookingId: string,
    public seatId: string,
    public price: number
  ) {}
}
