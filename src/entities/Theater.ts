export class Theater {
  constructor(
    public readonly id: string,
    public name: string,
    public cityId: string,
    public address: string,
    public screens: Screen[] = []
  ) {}

  addScreen(screen: Screen): void {
    this.screens.push(screen);
  }
}
