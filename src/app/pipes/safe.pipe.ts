import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml, SafeResourceUrl, SafeScript, SafeStyle, SafeUrl } from '@angular/platform-browser';

@Pipe({
  name: 'safe'
})
export class SafePipe implements PipeTransform {

  constructor(
    private dom_sanitizer: DomSanitizer
  ) {

  }
  transform(value: string, type: 'html' | 'style' | 'script' | 'url' | 'resourceUrl'): SafeHtml | SafeStyle | SafeScript | SafeUrl | SafeResourceUrl {
    switch (type) {
      case 'html':
        return this.dom_sanitizer.bypassSecurityTrustHtml(value);
      case 'style':
        return this.dom_sanitizer.bypassSecurityTrustStyle(value);
      case 'script':
        return this.dom_sanitizer.bypassSecurityTrustScript(value);
      case 'url':
        return this.dom_sanitizer.bypassSecurityTrustUrl(value);
      case 'resourceUrl':
        return this.dom_sanitizer.bypassSecurityTrustResourceUrl(value);
      default:
        throw new Error(`Invalid safe type specified: ${type}`);
    }
  }

}
