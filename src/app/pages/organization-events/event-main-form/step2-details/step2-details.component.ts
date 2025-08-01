import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Camera, CameraResultType } from '@capacitor/camera';
import { IonItemSliding, ItemReorderEventDetail } from '@ionic/angular';
import { FileInputValidators } from '@ngx-dropzone/cdk';
import { CameraService } from 'src/app/services/camera.service';
import { UtilityService } from 'src/app/services/utility.service';

@Component({
  selector: 'app-step2-details',
  templateUrl: './step2-details.component.html',
  styleUrls: ['./step2-details.component.scss'],
})
export class Step2DetailsComponent implements OnInit {

  @Input() form!: FormGroup;

  @Output() next = new EventEmitter<any>();

  constructor(
    private form_builder: FormBuilder,
    private utility_service: UtilityService,
    private camera_service: CameraService
  ) { }

  get picture_form(): FormGroup {
    return this.form.get('picture_info') as FormGroup;
  }

  get description_items_array(): FormArray {
    return this.form.get('description_items') as FormArray;
  }

  get is_editing_picture(): boolean {
    return this.picture_form.get('is_editing')?.value;
  }

  ngOnInit() { }

  goToNext() {
    this.next.emit();
  }

  async takePicture() {
    const capture_info = await this.camera_service.takePicture();

    var imageUrl = capture_info.image.webPath;
    this.picture_form.get('temp_src')?.setValue(imageUrl);
    this.picture_form.get('img_file')?.setValue(capture_info.file);
    this.picture_form?.get('is_editing')?.setValue(true);
  }

  setValues(event: any) {
    this.picture_form.get('is_editing')?.setValue(false);
    this.picture_form.get('x_position')?.setValue(event.x.position);
    this.picture_form.get('y_position')?.setValue(event.y.position);
    this.picture_form.get('zoom')?.setValue(event.zoom_fixed);
  }

  testLoadCropper() {
    this.picture_form.get('is_editing')?.setValue(true);
  }

  /**
 * Submits the form and emits an event to move to the next step.
 *
 * @remarks
 * This function should be called when the user is ready to move to the next step. It
 * performs the following steps:
 *
 * 1. Logs the form data to the console for debugging purposes.
 * 2. Marks all form controls as touched to ensure that all required fields have been
 *    entered.
 * 3. Checks if the form is valid. If it is not valid, it marks all invalid fields as
 *    dirty and displays a toast message.
 * 4. If the form is valid, it emits an event to move to the next step.
 *
 * @example
 * ```typescript
 * form.value = {
 *   // form data
 * };
 * form.markAsDirty();
 * form.markAsTouched();
 * this.step2Details.submit();
 * ```
 */
  submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      const keys = Object.keys(this.form.controls);
      keys.forEach(key => {
        const value = this.form.get(key)?.value;
        if (!Array.isArray(value)) {
          if (this.form.get(key)?.invalid) {
            this.form.get(key)?.markAsDirty();
          }
        } else {
          const form_array = (this.form.get(key) as FormArray).controls;
          form_array.forEach(f => {
            if (f.invalid) {
              f.markAsTouched();
              f.markAsDirty();
            }
          });
        }
      });
      this.utility_service.toast('Please fill all the required fields', 'bottom', 1500, 'error-toast');
      return;
    }
    this.next.emit('');
  }

  handleReorder(ev: CustomEvent<ItemReorderEventDetail>) {
    this.utility_service.reorderFromArray(this.description_items_array, ev.detail.from, ev.detail.to);
    ev.detail.complete();
    
    this.description_items_array.controls.forEach((item, index, array) => {
      item.get('index')?.setValue(index);
      item.get('sort_by')?.setValue(index + 1);
    });
  }

  addContainer(container_type: 'text' | 'image' | 'video') {
    const container = this.form_builder.group({
    })
    const index = this.description_items_array.length;
    container.addControl('idDescriptionType', new FormControl(container_type, [Validators.required]));
    container.addControl('type', new FormControl(container_type, [Validators.required]));
    container.addControl('index', new FormControl(index, [Validators.required]));
    container.addControl('sort_by', new FormControl(index + 1, [Validators.required]));
    if (container_type === 'text') {

      container.patchValue({ idDescriptionType: 1 });
      container.addControl('description', new FormControl('', [Validators.required]));
    }
    if (container_type === 'image') {
      container.patchValue({ idDescriptionType: 2 });
      const validators = [
        FileInputValidators.accept("image/*"),
        FileInputValidators.maxSize(5000000),
        Validators.required
      ];
      container.addControl('file', new FormControl(undefined, validators));
      container.addControl('temp_src', new FormControl(undefined));
      container.addControl('src_path', new FormControl(undefined));
    }
    if (container_type === 'video') {
      container.patchValue({ idDescriptionType: 3 });
      container.addControl('video_frame', new FormControl('', [Validators.required, Validators.maxLength(1000)]));
    }

    this.description_items_array.push(container);
  }

  customCounterFormatter(inputLength: number, maxLength: number) {
    return `${maxLength - inputLength} characters remaining`;
  }

  async removeContainer(sliding: IonItemSliding, index: number, action: 'slide' | 'click') {
    if (this.description_items_array.valid) {
      if (action === 'click') {
        await sliding.close();
      }
      const response = await this.utility_service.confirm({
        header: 'Are you sure?',
        message: 'Please confirm you want to delete this element'
      },
        'No',
        'Delete it');
      if (response) {
        this.description_items_array.removeAt(index);
      }
    } else {
      if (action === 'click') {
        await sliding.close();
      }
      this.description_items_array.removeAt(index);
    }
  }

}
