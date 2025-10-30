import { v4 as uuidv4 } from "uuid";
import { Booking, BookingStatus } from "../entities/Booking";
import { SeatLock } from "../entities/SeatLock";
import { IBookingRepository } from "../repositories/BookingRepository";
import { ISeatRepository } from "../repositories/SeatRepository";
import { IShowRepository } from "../repositories/ShowRepository";

export class BookingService {
  private readonly LOCK_DURATION_MINUTES = 10;
  private locks: Map<string, SeatLock> = new Map();

  constructor(
    private bookingRepo: IBookingRepository,
    private seatRepo: ISeatRepository,
    private showRepo: IShowRepository
  ) {
    // Background job to clean expired locks
    this.startLockCleanupJob();
  }

  // ───────────────────────────────────────────────────────────────
  // STEP 1: Lock seats temporarily
  // ───────────────────────────────────────────────────────────────
  async lockSeats(
    showId: string,
    seatIds: string[],
    userId: string
  ): Promise<{ success: boolean; lockId?: string; message?: string }> {
    // Validate show exists
    const show = await this.showRepo.findById(showId);
    if (!show) {
      return { success: false, message: "Show not found" };
    }

    // Validate seats exist and calculate price
    const showSeats = await this.seatRepo.findByShow(showId);
    const requestedSeats = showSeats.filter((s) => seatIds.includes(s.seat.id));

    if (requestedSeats.length !== seatIds.length) {
      return { success: false, message: "Some seats not found" };
    }

    // Try to lock seats in database
    const expiresAt = new Date(
      Date.now() + this.LOCK_DURATION_MINUTES * 60 * 1000
    );
    const locked = await this.seatRepo.lockSeats(
      showId,
      seatIds,
      userId,
      expiresAt
    );

    if (!locked) {
      return { success: false, message: "Some seats are already taken" };
    }

    // Create lock record
    const lockId = uuidv4();
    const seatLock = new SeatLock(
      lockId,
      showId,
      seatIds,
      userId,
      new Date(),
      expiresAt
    );
    this.locks.set(lockId, seatLock);

    return { success: true, lockId };
  }

  // ───────────────────────────────────────────────────────────────
  // STEP 2: Confirm booking after payment
  // ───────────────────────────────────────────────────────────────
  async confirmBooking(
    lockId: string,
    userId: string,
    paymentDetails: any
  ): Promise<{ success: boolean; booking?: Booking; message?: string }> {
    // Validate lock
    const lock = this.locks.get(lockId);
    if (!lock) {
      return { success: false, message: "Invalid or expired lock" };
    }

    if (lock.userId !== userId) {
      return { success: false, message: "Unauthorized" };
    }

    if (lock.isExpired()) {
      await this.seatRepo.unlockSeats(lock.showId, lock.seatIds);
      this.locks.delete(lockId);
      return { success: false, message: "Lock expired" };
    }

    // Process payment (integration with payment gateway)
    const paymentSuccess = await this.processPayment(paymentDetails);
    if (!paymentSuccess) {
      return { success: false, message: "Payment failed" };
    }

    // Calculate total amount
    const showSeats = await this.seatRepo.findByShow(lock.showId);
    const bookedSeats = showSeats.filter((s) =>
      lock.seatIds.includes(s.seat.id)
    );
    const totalAmount = bookedSeats.reduce(
      (sum, s) => sum + s.seat.getPrice(),
      0
    );

    // Create booking
    const booking = new Booking(
      uuidv4(),
      userId,
      lock.showId,
      lock.seatIds,
      totalAmount,
      BookingStatus.CONFIRMED,
      new Date(),
      new Date()
    );

    // Mark seats as booked (atomic operation)
    await this.seatRepo.bookSeats(lock.showId, lock.seatIds);
    await this.bookingRepo.create(booking);

    // Remove lock
    this.locks.delete(lockId);

    return { success: true, booking };
  }

  // ───────────────────────────────────────────────────────────────
  // Cancel booking
  // ───────────────────────────────────────────────────────────────
  async cancelBooking(bookingId: string, userId: string): Promise<boolean> {
    const booking = await this.bookingRepo.findById(bookingId);

    if (!booking || booking.userId !== userId) {
      throw new Error("Booking not found or unauthorized");
    }

    // Check cancellation policy (e.g., 2 hours before show)
    const show = await this.showRepo.findById(booking.showId);
    if (!show) {
      throw new Error("Show not found");
    }

    const hoursUntilShow =
      (show.startTime.getTime() - Date.now()) / (1000 * 60 * 60);
    if (hoursUntilShow < 2) {
      throw new Error("Cannot cancel within 2 hours of show");
    }

    booking.cancel();
    await this.bookingRepo.update(booking);

    // Release seats
    await this.seatRepo.unlockSeats(booking.showId, booking.seatIds);

    // Process refund
    await this.processRefund(booking.totalAmount);

    return true;
  }

  // ───────────────────────────────────────────────────────────────
  // Get user bookings
  // ───────────────────────────────────────────────────────────────
  async getUserBookings(userId: string): Promise<Booking[]> {
    return this.bookingRepo.findByUser(userId);
  }

  // ───────────────────────────────────────────────────────────────
  // Helper methods
  // ───────────────────────────────────────────────────────────────
  private async processPayment(paymentDetails: any): Promise<boolean> {
    // Integration with Stripe, Razorpay, etc.
    // For demo, always return true
    return true;
  }

  private async processRefund(amount: number): Promise<boolean> {
    // Refund logic
    return true;
  }

  private startLockCleanupJob(): void {
    // Run every minute to clean expired locks
    setInterval(() => {
      const now = new Date();
      for (const [lockId, lock] of this.locks.entries()) {
        if (lock.isExpired()) {
          this.seatRepo.unlockSeats(lock.showId, lock.seatIds);
          this.locks.delete(lockId);
        }
      }
    }, 60 * 1000);
  }
}
