import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-image-placeholder',
  templateUrl: './image-placeholder.component.html',
  styleUrls: ['./image-placeholder.component.scss'],
})
export class ImagePlaceholderComponent implements OnInit {

  @Input() src: string = '';
  @Input() alt: string = '';
  @Input() error_src: string = '';
  @Input() aspect_ratio: number = 0;
  @Input() force_ratio: boolean = false;
  @Input() local_path: boolean = false;
  @Input() is_background: boolean = false;
  @Input() force_production: boolean = true;
  @Input() position: {
    zoom: number;
    x_position: number;
    y_position: number;
  } = {
      zoom: 1,
      x_position: 50,
      y_position: 50,
    }

  @ViewChild('container') container!: ElementRef;

  constructor(
    private sanitizer: DomSanitizer,
  ) { }

  ngOnInit() {
    setTimeout(() => {
      if (!this.force_ratio) {
        if (this.container) {
          const width = this.container.nativeElement.clientWidth;
          if (this.aspect_ratio !== 0) {
            const height = width * this.aspect_ratio;
            this.container.nativeElement.style.height = `${height}px`;
          } else {
            this.container.nativeElement.style.height = `${width}px`;
          }
        }
      }
    }, 100);
  }

  getSrc(photo: any, sanitize?: boolean): any {
    let src: string | SafeResourceUrl;

    if (photo.temp_src || photo.src_path?.startsWith('blob')) {

      if (sanitize) {
        src = photo.temp_src || photo.src_path;
      } else {
        src = this.sanitizer.bypassSecurityTrustResourceUrl(photo.temp_src);
      }
    } else if (photo.src_path?.startsWith('http')) {
      src = photo.src_path;
    } else {
      // src = `${environment.serverURL}${photo.src_path}`;
      src = `${photo.src_path}`;
    }
    return src;
  }

  getNewStyle(photo: any, self_div: any) {
    const url = this.getSrc(photo, true);
    let zoom = (this.position.zoom || 1) * 100;
    if (zoom < 100) {
      zoom = 100;
    }
    const h = this.getHeight(self_div);
    const style =
    {
      'background-image': `url('${url}')`,
      'background-size': `${zoom}%`,
      'background-position-x': `${this.position.x_position}%`,
      'background-position-y': `${this.position.y_position}%`,
      height: `${h}px`
    }
    return style;
  }

  calculateHeight(div_container: any) {
    const h = this.getHeight(div_container);
    return { height: `${h}px` };
  }

  getHeight(self_div: any) {
    const width = self_div.offsetWidth;
    const h = width / 1.777776;
    return h;
  }

}
