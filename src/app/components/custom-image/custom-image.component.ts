import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { IonImg } from '@ionic/angular';

@Component({
  selector: 'app-custom-image',
  templateUrl: './custom-image.component.html',
  styleUrls: ['./custom-image.component.scss'],
})
export class CustomImageComponent implements OnInit {

  @ViewChild('ion_img') ion_img!: IonImg;

  @Input() src: string = '';
  @Input() alt: string = '';
  @Input() size!: {
    width: number | string;
    height: number | string;
  }

  containerStyle: any = {
    width: '300px', // Default width
    height: '200px', // Default height
    overflow: 'hidden', // Hide overflowing content
    position: 'relative' // Positioning context for absolute positioning
  };

  imageStyle: any = {
    position: 'absolute', // Position exact image relative to container
    top: '0',
    left: '0',
    width: '100%', // Fill container horizontally
    height: 'auto' // Maintain aspect ratio
  };

  @Input() local_path: boolean = false;
  loading: boolean = true;

  is_loaded = false;

  constructor() { }

  get height() {
    if (this.size) {
      if (isNaN(Number(this.size.height))) {
        return this.size.height;
      }
      return `${this.size.height}px`;
    }
    return '100%';
  }

  get width() {
    if (this.size) {
      if (isNaN(Number(this.size.width))) {
        return this.size.width;
      }
      return `${this.size.width}px`;
    }
    return '100%';
  }

  ngOnInit() {
    this.is_loaded = true;
  }

  loaded(event: CustomEvent<any>) {
    this.loading = false;
  }

  onError(event: any) {
  }


}
