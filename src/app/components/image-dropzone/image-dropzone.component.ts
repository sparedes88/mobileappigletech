import { AfterContentInit, Component, Input, OnDestroy, OnInit, forwardRef } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, NG_VALUE_ACCESSOR } from '@angular/forms';
import { Platform } from '@ionic/angular';
import { DropzoneComponent } from '@ngx-dropzone/cdk';
import { Subscription } from 'rxjs';
import { UtilityService } from 'src/app/services/utility.service';

@Component({
  selector: 'app-image-dropzone',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ImageDropzoneComponent),
      multi: true
    }
  ],
  templateUrl: './image-dropzone.component.html',
  styleUrls: ['./image-dropzone.component.scss'],
})
export class ImageDropzoneComponent extends DropzoneComponent implements AfterContentInit, OnDestroy {

  @Input() invalid: boolean = false;
  @Input() convert_to_blob: boolean = true;
  @Input() form_group!: FormGroup | AbstractControl;

  subscription!: Subscription | undefined;
  error_state: boolean = false;

  constructor(
    private platform: Platform,
    private utility_service: UtilityService
  ) {
    super();
  }

  get filename() {
    if (this.value) {
      return (this.value as File).name;
    }
    return '';
  }
  override ngAfterContentInit(): void {
    this.subscription = this.fileInputDirective?.ngControl.valueChanges?.subscribe(value => {
      if (value) {
        if (this.fileInputDirective?.ngControl.getError('maxSize')) {
          this.value = null;
          this.fileInputDirective?.ngControl.reset();
          this.error_state = true;
        } else {
          if (this.convert_to_blob) {
            const blob = new Blob([value], { type: value.type });
            const url = URL.createObjectURL(blob);
            const group = this.form_group as FormGroup;
            group.addControl('file_info', new FormControl({
              src_path: url
            }))
          }
          this.error_state = false;
        }
      }
    });
  }
  public onContainerClick(): void {
    this.openFilePicker();
    this.error_state = false;
  }

  test(event: any) {
    console.log(event);
  }


  clear(event: MouseEvent) {
    event.stopPropagation();
    this.value = null;
    this.error_state = false
  }

  override ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
}
