import { Service, signal } from '@angular/core';

@Service()
export class ClockService {
  readonly now = signal(Date.now());

  private timer = setInterval(() => {
    this.now.set(Date.now());
  }, 60_000);

  ngOnDestroy(): void {
    clearInterval(this.timer);
  }
}
