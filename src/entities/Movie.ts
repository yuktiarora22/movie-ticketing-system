export class Movie {
  constructor(
    public readonly id: string,
    public title: string,
    public description: string,
    public durationMinutes: number,
    public language: string,
    public genre: string[],
    public releaseDate: Date,
    public posterUrl: string,
    public rating: number
  ) {}
}
