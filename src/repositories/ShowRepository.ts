import { Show } from "../entities/Show";

export interface IShowRepository {
  findById(showId: string): Promise<Show | null>;
  findByMovieAndCity(
    movieId: string,
    cityId: string,
    date: Date
  ): Promise<Show[]>;
  create(show: Show): Promise<Show>;
}

export class ShowRepository implements IShowRepository {
  // In real app: use TypeORM, Prisma, or raw SQL
  private shows: Map<string, Show> = new Map();

  async findById(showId: string): Promise<Show | null> {
    return this.shows.get(showId) || null;
  }

  async findByMovieAndCity(
    movieId: string,
    cityId: string,
    date: Date
  ): Promise<Show[]> {
    // SQL Query would be:
    // SELECT s.* FROM shows s
    // JOIN screens sc ON s.screen_id = sc.id
    // JOIN theaters t ON sc.theater_id = t.id
    // WHERE s.movie_id = ? AND t.city_id = ?
    //   AND DATE(s.start_time) = DATE(?)

    return Array.from(this.shows.values()).filter((show) => {
      return show.movieId === movieId;
      // Additional filtering logic
    });
  }

  async create(show: Show): Promise<Show> {
    this.shows.set(show.id, show);
    return show;
  }
}
