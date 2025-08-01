import { Pipe, PipeTransform } from '@angular/core';
import * as moment from 'moment-timezone';
@Pipe({
  name: 'momentDate'
})
export class MomentDatePipe implements PipeTransform {

  /**
 * Transforms a date into a string using the Moment.js library.
 *
 * @param value - The date to be transformed.
 * @param format - The format string to be used for the transformation.
 * @param timezone - The time zone to be used for the transformation. If not specified, the default time zone will be used.
 * @returns The transformed date string.
 */
  transform(value: any, format: string = 'YYYY-MM-DD HH:mm:ss', timezone?: string, is_utc?: boolean): any {
    if (!timezone) {
      timezone = moment.tz.guess();
    }
    // Assuming value is a valid date string or Date object
    if (is_utc) {
      return moment.tz(value, timezone).utc().format(format);
    }
    return moment.tz(value, timezone).format(format);
  }
}
