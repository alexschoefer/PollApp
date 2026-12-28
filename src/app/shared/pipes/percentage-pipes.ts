import { Pipe, PipeTransform } from "@angular/core";


@Pipe({
    name: 'percentage',
    standalone: true,
})

/**
 * A custom Angular pipe that calculates the percentage of a value relative to a total.
 */
export class PercentagePipe implements PipeTransform {
    transform(value: number, total: number): string {
      if (total <= 0) {
        return '0%';
      }
  
      const percentage = (value / total) * 100;
      return `${Math.round(percentage)}%`;
    }
  }
