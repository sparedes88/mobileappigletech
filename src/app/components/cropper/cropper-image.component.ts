import { Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { CropperComponent } from 'angular-cropperjs';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-cropper-image',
  templateUrl: './cropper-image.component.html',
  styleUrls: ['./cropper-image.component.scss'],
})
export class CropperImageComponent implements OnInit {

  @Input() src!: string;
  @Input() positions!: any;

  @Output() export: EventEmitter<any> = new EventEmitter();

  @ViewChild('test_form') test_form!: ElementRef;


  form_group = this.form_builder.group({
    y_position: new FormControl(50, [Validators.required]),
    x_position: new FormControl(50, [Validators.required]),
    zoom: new FormControl(1, [Validators.required]),
    aspect_ratio: new FormControl(1, [Validators.required]),
    natural_width: new FormControl(0),
    natural_height: new FormControl(0),
    actual_width: new FormControl(0),
    actual_height: new FormControl(0),
    src_path: new FormControl(),
    temp_src: new FormControl(undefined),
    id: new FormControl(undefined),
    ready: new FormControl(false),
    is_enable: new FormControl(false)
  })

  default_config: any = {
    aspectRatio: 1.777777777,
    initialAspectRatio: NaN,
    dragMode: 'move',
    autoCropArea: 1,
    movable: true,
    zoomable: true,
    zoom: 1,
    scalable: true,
    viewMode: 1,
    checkOrientation: !environment.production,
    rotatable: true,
    cropBoxResizable: false,
    toggleDragModeOnDblclick: false,
    cropBoxMovable: false,
    // modal: false,
    guides: false,
    center: true,
    // highlight: false,
    data: {
      x: 0,
      y: 0,
      width: 444,
      height: 250,
      rotate: 0,
      scaleX: 1,
      scaleY: 1
    },
    // autoCropArea: 1,
    // restore: false,
  }

  size: {
    width: number;
    height: number;
  } = {
      width: 444.44,
      height: 250
    }

  get config() {
    if (this.test_form) {
      this.size.width = this.test_form.nativeElement.offsetWidth;
      this.size.height = this.size.width / 1.77777776;
      this.default_config.data.width = this.size.width;
      this.default_config.data.height = this.size.height;
    }
    return this.default_config;
  }

  constructor(
    private form_builder: FormBuilder
  ) { }



  ngOnInit() {
    if (this.positions) {
      this.form_group.patchValue(this.positions);
    }

  }


  getSrc(): any {
    return this.src.startsWith('http') || this.src.startsWith('blob') || this.src.startsWith('capacitor') ? this.src : `${environment.base_url}${this.src}`;
  }

  cropperReady(cropper_js: CropperComponent, ready: boolean, form_group: FormGroup) {
    const form_size = {
      width: 0,
      height: 0,
    }
    form_size.width = this.test_form.nativeElement.clientWidth;
    form_size.height = this.test_form.nativeElement.clientHeight;
    if (ready) {
      const element_ref: ElementRef = cropper_js.image;
      const { width, height } = element_ref.nativeElement;
      const new_aspect_ratio = width / height;
      const cropper = cropper_js.cropper;
      // const canvas_data_fixed = {
      //   left: 0,
      //   top: 17.3125,
      //   width: 444.44444,
      //   height: 250
      // }
      const canvas_data_fixed = {
        left: 0,
        top: 17.3125,
        width: form_size.width,
        height: form_size.height
      }
      if (new_aspect_ratio > 1) {
        // means is more vertical
        // canvas_data_fixed.width = 444.44444;
        canvas_data_fixed.width = form_size.width;
        canvas_data_fixed.height = canvas_data_fixed.width / new_aspect_ratio;
      }
      canvas_data_fixed.top = cropper.getContainerData().height / 2 - cropper.getCanvasData().height / 2;

      // const crop_box_data = {
      //   height: 250,
      //   width: 444.44444
      // }
      const crop_box_data = {
        width: form_size.width,
        height: form_size.height
      }
      cropper_js.cropper.setCropBoxData(crop_box_data);

      cropper_js.cropper.setCanvasData(canvas_data_fixed);
      const options = (cropper_js.cropper as any).options.data;

      form_group.get('natural_height')?.setValue(options.height);
      form_group.get('natural_width')?.setValue(options.width);
      cropper_js.cropperOptions.aspectRatio = 1.7777777777777777;
      if (!form_group.get('is_new')) {
        let zoom = (form_group.get('zoom')?.value || 1);
        const container_width = (cropper as any).cropBoxData.width;
        canvas_data_fixed.height = canvas_data_fixed.height * zoom;
        canvas_data_fixed.width = canvas_data_fixed.width * zoom;
        canvas_data_fixed.top = cropper.getContainerData().height / 2 - cropper.getCanvasData().height / 2;

        cropper_js.cropper.setCanvasData(canvas_data_fixed);
        cropper_js.cropper.setCropBoxData(crop_box_data);
        const canvasData = (cropper_js.cropper as any).canvasData

        const width = canvasData.maxLeft - canvasData.minLeft
        const h = canvasData.maxTop - canvasData.minTop
        const y_value = (Number(form_group.get('y_position')?.value) - 100) * -1
        const actual_left_size = width * Number(form_group.get('x_position')?.value) / 100;
        const actual_top_size = h * y_value / 100;
        const left = actual_left_size - canvasData.maxLeft;
        const top = actual_top_size + canvasData.minTop;
        const position_data = {
          left: -left,
          top
        }
        cropper_js.cropper.setCanvasData(position_data);
        cropper_js.cropper.setCropBoxData(crop_box_data);
        if (
          (
            position_data.left.toFixed(4) === (cropper as any).canvasData.maxLeft.toFixed(4) ||
            position_data.top.toFixed(4) === (cropper as any).canvasData.maxTop.toFixed(4)
          )
          && ((cropper as any).canvasData.maxTop > 0 || (cropper as any).canvasData.maxLeft > 0)
        ) {
          if (position_data.top.toFixed(4) === (cropper as any).canvasData.maxTop.toFixed(4)) {
            position_data.top = 0;
          }
          if (position_data.left.toFixed(4) === (cropper as any).canvasData.maxLeft.toFixed(4)) {
            position_data.left = 0;
          }
          cropper_js.cropper.setCanvasData(position_data);
          cropper_js.cropper.setCropBoxData(crop_box_data);
          const new_canvas_data = (cropper_js.cropper as any).canvasData;
          const new_width = new_canvas_data.maxLeft - new_canvas_data.minLeft;
          const new_actual_left_size = new_width * Number(form_group.get('x_position')?.value) / 100;
          const new_left = new_actual_left_size - new_canvas_data.maxLeft;
          position_data.left = -new_left;
          cropper_js.cropper.setCanvasData(position_data);
          cropper_js.cropper.setCropBoxData(crop_box_data);
        }
        // cropper_js.cropper.disable();
      }
    }
  }

  setCropperValues(cropper_js: any, form_group: FormGroup, disable_after?: boolean) {
    const form_size = {
      width: 0,
      height: 0,
    }
    form_size.width = this.test_form.nativeElement.clientWidth;
    form_size.height = this.test_form.nativeElement.clientHeight;
    const cropper = cropper_js.cropper;
    const cropBoxData = cropper.cropBoxData;
    const canvasData = cropper.canvasData;
    const canvas_data = cropper.getCanvasData();
    const container_width = cropper.cropBoxData.width;
    // const container_percent = container_width / 444.4444444 * 100;
    const container_percent = container_width / form_size.width * 100;
    const actual_ratio = canvas_data.naturalWidth / canvas_data.naturalHeight;
    const ratio_percent = actual_ratio * 100 / this.default_config.aspectRatio;
    const zoom_percent = canvas_data.height / form_group.get('natural_height')?.value;
    const min_zoom = container_percent / ratio_percent;
    const zoom_fixed = zoom_percent / min_zoom;
    const data = {
      x: {
        max: canvasData.maxLeft,
        min: canvasData.minLeft,
        value: canvas_data.left,
        center: 0,
        width: canvasData.maxLeft - canvasData.minLeft,
        position: 0
      },
      y: {
        max: canvasData.maxTop,
        min: canvasData.minTop,
        value: canvas_data.top,
        center: 0,
        width: canvasData.maxTop - canvasData.minTop,
        position: 0
      },
      zoom: (zoom_fixed || 1) * 100,
      zoom_fixed
    }
    data.x.center = data.x.max - ((data.x.width) / 2);
    data.y.center = data.y.max - ((data.y.width) / 2);
    data.x.position = 50 * (data.x.value - data.x.max) / (data.x.center - data.x.max);
    data.y.position = 50 * (data.y.value - data.y.max) / (data.y.center - data.y.max);
    this.export.emit(data);
  }

}
