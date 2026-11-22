import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'clockFormat',
})
export class ClockFormatPipe implements PipeTransform {
  transform(value: unknown, ...args: unknown[]): unknown {
    return null;
  }
}
