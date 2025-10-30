import { BookingService } from "../../services/BookingService";
import { BookingRepository } from "../../repositories/BookingRepository";
import { SeatRepository } from "../../repositories/SeatRepository";
import { ShowRepository } from "../../repositories/ShowRepository";

describe("BookingService", () => {
  let bookingService: BookingService;
  let mockBookingRepo: jest.Mocked<BookingRepository>;
  let mockSeatRepo: jest.Mocked<SeatRepository>;
  let mockShowRepo: jest.Mocked<ShowRepository>;

  beforeEach(() => {
    mockBookingRepo = {
      create: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
      findByUser: jest.fn(),
    } as any;

    mockSeatRepo = {
      findByShow: jest.fn(),
      lockSeats: jest.fn(),
      unlockSeats: jest.fn(),
      bookSeats: jest.fn(),
    } as any;

    mockShowRepo = {
      findById: jest.fn(),
      findByMovieAndCity: jest.fn(),
    } as any;

    bookingService = new BookingService(
      mockBookingRepo,
      mockSeatRepo,
      mockShowRepo
    );
  });

  describe("lockSeats", () => {
    it("should successfully lock available seats", async () => {
      const showId = "show-123";
      const seatIds = ["seat-1", "seat-2"];
      const userId = "user-123";

      mockShowRepo.findById.mockResolvedValue({ id: showId } as any);
      mockSeatRepo.findByShow.mockResolvedValue([
        { seat: { id: "seat-1", getPrice: () => 150 } },
        { seat: { id: "seat-2", getPrice: () => 150 } },
      ] as any);
      mockSeatRepo.lockSeats.mockResolvedValue(true);

      const result = await bookingService.lockSeats(showId, seatIds, userId);

      expect(result.success).toBe(true);
      expect(result.lockId).toBeDefined();
    });

    it("should fail when seats are already locked", async () => {
      mockShowRepo.findById.mockResolvedValue({ id: "show-123" } as any);
      mockSeatRepo.findByShow.mockResolvedValue([]);
      mockSeatRepo.lockSeats.mockResolvedValue(false);

      const result = await bookingService.lockSeats(
        "show-123",
        ["seat-1"],
        "user-1"
      );

      expect(result.success).toBe(false);
      expect(result.message).toContain("already taken");
    });
  });

  // Test concurrent booking scenarios
  it("should handle concurrent booking attempts", async () => {
    // Simulate two users trying to book same seat
    const showId = "show-123";
    const seatId = "seat-1";

    const promise1 = bookingService.lockSeats(showId, [seatId], "user-1");
    const promise2 = bookingService.lockSeats(showId, [seatId], "user-2");

    const [result1, result2] = await Promise.all([promise1, promise2]);

    // Only one should succeed
    const successCount = [result1, result2].filter((r) => r.success).length;
    expect(successCount).toBe(1);
  });
});
