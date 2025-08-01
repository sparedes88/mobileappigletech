import { Directive, ElementRef, HostListener, Input, OnChanges, OnInit, Renderer2, SimpleChanges } from '@angular/core';
import { environment } from 'src/environments/environment';
import { environment as production } from 'src/environments/environment.prod';
import { GeneralPictureModel } from '../models/image.model';

@Directive({
  selector: '[appImgSrc]'
})
export class ImgSrcDirective implements OnInit, OnChanges {

  @Input('appImgSrc') imageUrl!: string;
  @Input() local_path: boolean = false;
  @Input() force_production: boolean = false;
  @Input() force_ratio: boolean = false;
  @Input() is_background: boolean = false;
  @Input() picture!: GeneralPictureModel;
  @Input() error_src!: string;

  calculated_aspect_ratio!: number;

  full_path!: string;

  constructor(private el: ElementRef, private renderer: Renderer2) {
  }

  async ngOnInit() {
    this.setSrc();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.hasOwnProperty('imageUrl')) {
      if (!changes['imageUrl'].firstChange) {
        this.setSrc();
      }
    }
  }
  async setSrc() {
    let size = await this.getImageSize(`${this.full_path}`).catch(error => {
      return;
    });
    const which_env = this.force_production ? production : environment;
    let base_url = this.local_path ? '' : which_env.base_url;

    this.full_path = `${base_url}${this.imageUrl}`;

    if (this.is_background) {
      console.log(size);
      console.log(this.full_path);
      this.renderer.setStyle(this.el.nativeElement, 'background-image', `url('${this.full_path}')`);
      const imgElement: HTMLImageElement = this.el.nativeElement;
      const parentElement: HTMLElement = imgElement.parentElement as HTMLElement;
      const topParentElement: HTMLElement = parentElement.parentElement as HTMLElement;
      if (topParentElement && size && this.imageUrl) {
        topParentElement.classList.remove('skeleton');
      }
    } else {
      this.renderer.setAttribute(this.el.nativeElement, 'src', `${this.full_path}`);
    }
    if (this.force_ratio) {
      setTimeout(() => {
        if (size) {
          const aspect_ratio = size.height / size.width;
          const imgElement: HTMLImageElement = this.el.nativeElement;

          const parentElement: HTMLElement = imgElement.parentElement as HTMLElement;
          this.renderer.setStyle(parentElement, 'width', `100%`);
          const container_width = parentElement.clientWidth;
          const new_height = container_width * aspect_ratio;
          this.renderer.setStyle(parentElement, 'height', `${new_height}px`);
        }
      }, 100);
    }
  }

  async getImageSize(imageUrl: string): Promise<{ width: number, height: number }> {
    return new Promise<{ width: number, height: number }>((resolve, reject) => {
      const img = new Image();
      img.onload = function () {
        resolve({ width: img.width, height: img.height });
      };
      img.onerror = function () {
        reject({});
      };
      img.src = imageUrl;
    });
  }

  @HostListener('load') onLoad() {
    this.hideSkeleton();
  }
  @HostListener('ionImgDidLoad') onIonImgLoad() {
    this.hideSkeleton();
    console.log('Load');

  }

  @HostListener('ionError') onIonError(event: any) {
    console.log(event);
    console.log(this);

    console.log('Error loading image');
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.setSize();
  }

  hideSkeleton() {
    setTimeout(async () => {
      const imgElement: HTMLImageElement = this.el.nativeElement;
      const parentElement: HTMLElement = imgElement.parentElement as HTMLElement;
      if (!this.calculated_aspect_ratio) {
        const size = await this.getImageSize(`${this.full_path}`);
        this.calculated_aspect_ratio = size.height / size.width;
      }
      if (this.force_ratio && parentElement.clientHeight === 0) {
        this.setSize();
      }
      // Remove skeleton effect by updating CSS class or styles
      parentElement.classList.remove('skeleton'); // Example using CSS class
      this.renderer.setStyle(imgElement, 'opacity', 1);
    }, 500);
  }

  setSize() {
    const imgElement: HTMLImageElement = this.el.nativeElement;
    const parentElement: HTMLElement = imgElement.parentElement as HTMLElement;
    this.renderer.setStyle(parentElement, 'width', `100%`);
    const container_width = parentElement.clientWidth;
    const new_height = container_width * this.calculated_aspect_ratio;
    this.renderer.setStyle(parentElement, 'height', `${new_height}px`);
  }

}
