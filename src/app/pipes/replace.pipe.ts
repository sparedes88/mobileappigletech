import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'replace'
})
export class ReplacePipe implements PipeTransform {

  transform(value: string, ...args: string[]): string {
    let numOfChunk = 2;

    let result = args.reduce((c, v, i, a) => i + numOfChunk <= a.length ? c.concat([a.slice(i, i + numOfChunk)]) : c, [] as any[])
    let message = value;
    result.forEach((array_of_arguments: string[]) => {
      if (array_of_arguments.length === 2) {
        message = message.replace(`\$\{${array_of_arguments[0]}\}`, array_of_arguments[1]);
      }
    });
    return message;
  }

}
