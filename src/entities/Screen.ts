import { Seat } from "./Seat";

export class Screen {
  constructor(
    public readonly id: string,
    public name: string,
    public theaterId: string,
    public seats: Seat[] = []
  ) {}

  getTotalSeats(): number {
    return this.seats.length;
  }
}
