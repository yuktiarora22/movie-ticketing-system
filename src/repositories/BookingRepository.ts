import { Booking } from "../entities/Booking";

export interface IBookingRepository {
  create(booking: Booking): Promise<Booking>;
  findById(bookingId: string): Promise<Booking | null>;
  update(booking: Booking): Promise<Booking>;
  findByUser(userId: string): Promise<Booking[]>;
}

export class BookingRepository implements IBookingRepository {
  private bookings: Map<string, Booking> = new Map();

  async create(booking: Booking): Promise<Booking> {
    this.bookings.set(booking.id, booking);
    return booking;
  }

  async findById(bookingId: string): Promise<Booking | null> {
    return this.bookings.get(bookingId) || null;
  }

  async update(booking: Booking): Promise<Booking> {
    this.bookings.set(booking.id, booking);
    return booking;
  }

  async findByUser(userId: string): Promise<Booking[]> {
    return Array.from(this.bookings.values()).filter(
      (b) => b.userId === userId
    );
  }
}
