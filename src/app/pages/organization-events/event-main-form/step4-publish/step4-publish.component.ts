import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Platform } from '@ionic/angular';

@Component({
  selector: 'app-step4-publish',
  templateUrl: './step4-publish.component.html',
  styleUrls: ['./step4-publish.component.scss'],
})
export class Step4PublishComponent implements OnInit {

  @Input() main_form!: FormGroup;
  @Input() form!: FormGroup;

  @Input() organization: any;

  @Output() next = new EventEmitter<any>();
  @Output() open_preview = new EventEmitter<any>();

  is_local_path: boolean = false;

  constructor(
    private platform: Platform
  ) { }

  get basic_form() {
    return this.main_form.get('basic_info') as FormGroup;
  }
  get picture_form() {
    return this.main_form.get('details')?.get('picture_info') as FormGroup;
  }

  get picture_banner() {
    if (this.picture_form.get('temp_src')?.value) {
      this.is_local_path = true;
      return this.picture_form.get('temp_src')?.value;
    }
    if (this.organization) {
      if (this.organization.banner) {
        this.is_local_path = false;
        return this.organization.banner;
      }
    }
    this.is_local_path = true;
  }

  get button_size() {
    if (this.platform.width() > 991) {
      return 'default'
    }
    return 'small'
  }


  ngOnInit() { }

  preview() {
    this.open_preview.emit();
    // open preview
  }
  goToNext() {
    this.next.emit();
  }

}
