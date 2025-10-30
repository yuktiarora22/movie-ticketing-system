import { Request, Response } from "express";
import { BookingService } from "../services/BookingService";

export class BookingController {
  constructor(private bookingService: BookingService) {}

  // ───────────────────────────────────────────────────────────────
  // POST /api/v1/bookings/lock
  // ───────────────────────────────────────────────────────────────
  lockSeats = async (req: Request, res: Response): Promise<void> => {
    try {
      const { showId, seatIds } = req.body;
      const userId = req.user?.id; // From auth middleware

      if (!showId || !seatIds || seatIds.length === 0) {
        res.status(400).json({ error: "Invalid request" });
        return;
      }

      if (!userId) {
        res.status(401).json({ error: "Unauthorized: userId missing" });
        return;
      }

      const result = await this.bookingService.lockSeats(
        showId,
        seatIds,
        userId
      );

      if (result.success) {
        res.status(200).json({
          lockId: result.lockId,
          expiresIn: 600, // 10 minutes in seconds
          message: "Seats locked successfully",
        });
      } else {
        res.status(409).json({ error: result.message });
      }
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  };

  // ───────────────────────────────────────────────────────────────
  // POST /api/v1/bookings/confirm
  // ───────────────────────────────────────────────────────────────
  confirmBooking = async (req: Request, res: Response): Promise<void> => {
    try {
      const { lockId, paymentDetails } = req.body;
      const userId = req.user?.id;

      if (!lockId || !paymentDetails) {
        res.status(400).json({ error: "Invalid request" });
        return;
      }

      const result = await this.bookingService.confirmBooking(
        lockId,
        userId!,
        paymentDetails
      );

      if (result.success) {
        res.status(201).json({
          booking: result.booking,
          message: "Booking confirmed successfully",
        });
      } else {
        res.status(400).json({ error: result.message });
      }
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  };

  // ───────────────────────────────────────────────────────────────
  // DELETE /api/v1/bookings/:bookingId
  // ───────────────────────────────────────────────────────────────
  cancelBooking = async (req: Request, res: Response): Promise<void> => {
    try {
      const { bookingId } = req.params;
      const userId = req.user?.id;

      await this.bookingService.cancelBooking(bookingId!, userId!);

      res.status(200).json({ message: "Booking cancelled successfully" });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  };

  // ───────────────────────────────────────────────────────────────
  // GET /api/v1/users/:userId/bookings
  // ───────────────────────────────────────────────────────────────
  getUserBookings = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      const bookings = await this.bookingService.getUserBookings(userId!);

      res.status(200).json({ bookings });
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  };
}
