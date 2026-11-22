import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'relativeTime',
  standalone: true
})
export class RelativeTimePipe implements PipeTransform {

  transform(value: string | Date | undefined, now: number): string {

    if (value === undefined) {
      console.error('Invalid time representatrion suplied to relative time pipe')
      return ''
    }

    const createdAt = new Date(value).getTime();

    if (Number.isNaN(createdAt)) {
      console.error('Invalid time representatrion suplied to relative time pipe')
      return ''
    }

    const timeDelta = now - createdAt;

    if (timeDelta <= 0) {
      return 'now';
    }

    const timeDeltaSeconds = Math.floor(timeDelta / 1_000);

    if (timeDeltaSeconds < 60) {
      return 'now';
    }

    const timeDeltaMinute = Math.floor(timeDeltaSeconds / 60);

    if (timeDeltaMinute < 60) {
      return `${timeDeltaMinute}m`;
    }

    const timeDeltaHours = Math.floor(timeDeltaMinute / 60);

    if (timeDeltaHours < 24) {
      return `${timeDeltaHours}h`;
    }

    const timeDeltaDays = Math.floor(timeDeltaHours / 24);

    if (timeDeltaDays < 30) {
      return `${timeDeltaDays}d`;
    }

    const timeDeltaMonths = Math.floor(timeDeltaDays / 30);

    if (timeDeltaMonths < 12) {
      return `${timeDeltaMonths}mo`;
    }

    const timeDeltaYears = Math.floor(timeDeltaDays / 365);

    return `${timeDeltaYears}y`;
  }
}
