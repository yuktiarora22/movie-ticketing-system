import { Seat, SeatStatus } from "../entities/Seat";

export interface ShowSeat {
  seat: Seat;
  status: SeatStatus;
  lockedBy?: string | undefined;
  lockedUntil?: Date | undefined;
}

export interface ISeatRepository {
  findByShow(showId: string): Promise<ShowSeat[]>;
  lockSeats(
    showId: string,
    seatIds: string[],
    userId: string,
    expiresAt: Date
  ): Promise<boolean>;
  unlockSeats(showId: string, seatIds: string[]): Promise<void>;
  bookSeats(showId: string, seatIds: string[]): Promise<void>;
}

export class SeatRepository implements ISeatRepository {
  // show_seats table: show_id, seat_id, status, locked_by, locked_until
  private showSeats: Map<string, ShowSeat[]> = new Map();

  async findByShow(showId: string): Promise<ShowSeat[]> {
    return this.showSeats.get(showId) || [];
  }

  // ⚠️ CRITICAL: Use database transactions and row-level locking
  async lockSeats(
    showId: string,
    seatIds: string[],
    userId: string,
    expiresAt: Date
  ): Promise<boolean> {
    // SQL with pessimistic locking:
    // BEGIN TRANSACTION;
    // SELECT * FROM show_seats
    // WHERE show_id = ? AND seat_id IN (?)
    // FOR UPDATE; -- Row-level lock
    //
    // UPDATE show_seats
    // SET status = 'LOCKED', locked_by = ?, locked_until = ?
    // WHERE show_id = ? AND seat_id IN (?)
    //   AND status = 'AVAILABLE';
    // COMMIT;

    const seats = await this.findByShow(showId);
    const requestedSeats = seats.filter((s) => seatIds.includes(s.seat.id));

    // Check all seats are available
    const allAvailable = requestedSeats.every(
      (s) =>
        s.status === SeatStatus.AVAILABLE ||
        (s.status === SeatStatus.LOCKED &&
          s.lockedUntil &&
          s.lockedUntil < new Date())
    );

    if (!allAvailable) {
      return false;
    }

    // Lock seats
    requestedSeats.forEach((s) => {
      s.status = SeatStatus.LOCKED;
      s.lockedBy = userId;
      s.lockedUntil = expiresAt;
    });

    return true;
  }

  async unlockSeats(showId: string, seatIds: string[]): Promise<void> {
    // UPDATE show_seats
    // SET status = 'AVAILABLE', locked_by = NULL, locked_until = NULL
    // WHERE show_id = ? AND seat_id IN (?);

    const seats = await this.findByShow(showId);
    seats.forEach((s) => {
      if (seatIds.includes(s.seat.id)) {
        s.status = SeatStatus.AVAILABLE;
        s.lockedBy = undefined;
        s.lockedUntil = undefined;
      }
    });
  }

  async bookSeats(showId: string, seatIds: string[]): Promise<void> {
    // UPDATE show_seats
    // SET status = 'BOOKED'
    // WHERE show_id = ? AND seat_id IN (?);

    const seats = await this.findByShow(showId);
    seats.forEach((s) => {
      if (seatIds.includes(s.seat.id)) {
        s.status = SeatStatus.BOOKED;
      }
    });
  }
}
