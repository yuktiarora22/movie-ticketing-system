import express, { Express } from "express";
import { BookingController } from "./controllers/BookingController";
import { ShowController } from "./controllers/ShowController";
import { BookingService } from "./services/BookingService";
import { ShowService } from "./services/ShowService";
import { BookingRepository } from "./repositories/BookingRepository";
import { SeatRepository } from "./repositories/SeatRepository";
import { ShowRepository } from "./repositories/ShowRepository";

// Middleware
import { authMiddleware } from "./middleware/auth";
import { errorHandler } from "./middleware/errorHandler";

export function createApp(): Express {
  const app = express();
  app.use(express.json());

  // ───────────────────────────────────────────────────────────────
  // Dependency Injection (DI Container)
  // ───────────────────────────────────────────────────────────────
  const bookingRepo = new BookingRepository();
  const seatRepo = new SeatRepository();
  const showRepo = new ShowRepository();

  const bookingService = new BookingService(bookingRepo, seatRepo, showRepo);
  const showService = new ShowService(showRepo, seatRepo);

  const bookingController = new BookingController(bookingService);
  const showController = new ShowController(showService);

  // ───────────────────────────────────────────────────────────────
  // Routes
  // ───────────────────────────────────────────────────────────────

  // Public routes
  app.get("/api/v1/shows/:showId/seats", showController.getShowSeats);
  app.get("/api/v1/movies/:movieId/shows", showController.getMovieShows);

  // Protected routes (require authentication)
  app.post(
    "/api/v1/bookings/lock",
    authMiddleware,
    bookingController.lockSeats
  );
  app.post(
    "/api/v1/bookings/confirm",
    authMiddleware,
    bookingController.confirmBooking
  );
  app.delete(
    "/api/v1/bookings/:bookingId",
    authMiddleware,
    bookingController.cancelBooking
  );
  app.get(
    "/api/v1/users/bookings",
    authMiddleware,
    bookingController.getUserBookings
  );

  // Error handling
  app.use(errorHandler);

  return app;
}
