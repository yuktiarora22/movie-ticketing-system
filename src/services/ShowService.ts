import { Show } from "../entities/Show";
import { IShowRepository } from "../repositories/ShowRepository";
import { ISeatRepository, ShowSeat } from "../repositories/SeatRepository";

export class ShowService {
  constructor(
    private showRepo: IShowRepository,
    private seatRepo: ISeatRepository
  ) {}

  async getShowById(showId: string): Promise<Show | null> {
    return this.showRepo.findById(showId);
  }

  async getShowSeats(showId: string): Promise<ShowSeat[]> {
    return this.seatRepo.findByShow(showId);
  }

  async searchShows(
    movieId: string,
    cityId: string,
    date: Date
  ): Promise<Show[]> {
    return this.showRepo.findByMovieAndCity(movieId, cityId, date);
  }
}
