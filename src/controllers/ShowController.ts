import { Request, Response } from "express";
import { ShowService } from "../services/ShowService";

export class ShowController {
  constructor(private showService: ShowService) {}

  // ───────────────────────────────────────────────────────────────
  // GET /api/v1/shows/:showId/seats
  // ───────────────────────────────────────────────────────────────
  getShowSeats = async (req: Request, res: Response): Promise<void> => {
    try {
      const { showId } = req.params;
      const seats = await this.showService.getShowSeats(showId!);

      res.status(200).json({ seats });
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  };

  // ───────────────────────────────────────────────────────────────
  // GET /api/v1/movies/:movieId/shows
  // ───────────────────────────────────────────────────────────────
  getMovieShows = async (req: Request, res: Response): Promise<void> => {
    try {
      const { movieId } = req.params;
      const { city, date } = req.query;

      const shows = await this.showService.searchShows(
        movieId!,
        city as string,
        new Date(date as string)
      );

      res.status(200).json({ shows });
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  };
}
