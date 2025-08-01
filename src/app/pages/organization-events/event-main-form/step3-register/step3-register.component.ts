import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AbstractControl, FormArray, FormControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { IonItemSliding } from '@ionic/angular';
import { atLeastOneSelectedValidator, meetingUrlValidator } from 'src/app/models/custom-validator.model';
import { UtilityService } from 'src/app/services/utility.service';

@Component({
  selector: 'app-step3-register',
  templateUrl: './step3-register.component.html',
  styleUrls: ['./step3-register.component.scss'],
})
export class Step3RegisterComponent implements OnInit {

  @Input() form!: FormGroup;

  @Output() next = new EventEmitter<any>();

  constructor(
    private utility_service: UtilityService
  ) { }

  get want_register(): boolean { return this.form.get('want_register')?.value };
  get has_localities(): boolean { return this.form.get('has_localities')?.value };

  get localities_array(): FormArray {
    return this.form.get('localities') as FormArray;
  }
  ngOnInit() { }

  goToNext() {
    this.next.emit();
  }

  handleWantRegister(event: any) {
    this.form.get('want_register')?.setValue(this.want_register);
    if (this.want_register) {
      this.form.addControl('link', new FormControl('', [Validators.required, meetingUrlValidator()]));
    } else {
      this.form.removeControl('link');
    }
  }

  handleHasLocalities(event: any) {
    this.form.get('has_localities')?.setValue(this.has_localities);
    if (this.has_localities) {
      this.form.addControl('localities', new FormArray([], [atLeastOneSelectedValidator()]));
      this.form.removeControl('ticket_cost');
    } else {
      this.form.removeControl('localities');
      this.form.addControl('ticket_cost', new FormControl(0, []));
    }
  }

  addItem(is_last?: boolean) {
    if (is_last) {
      // Means are more 
      const second_to_last = this.localities_array.at(this.localities_array.length - 1);
      if (second_to_last.invalid) {
        this.utility_service.toast('Please fill out the above location correctly.', 'bottom', 1500, 'error-toast');
        return;
      }
    }
    const group = new FormGroup({
      'name': new FormControl('', [Validators.required, Validators.maxLength(75)]),
      'cost': new FormControl(0, [Validators.min(0)]),
      'max_guests_allowed': new FormControl(0, [Validators.min(0)]),
      'description': new FormControl('', [Validators.maxLength(1000)]),
      'first_run': new FormControl(true, [])
    });
    this.localities_array.push(group);
  }

  async removeItem(sliding: IonItemSliding, index: number, action: 'slide' | 'click') {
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
      if (action === 'click') {
        await sliding.close();
      }
      this.localities_array.removeAt(index);
    }
  }

  submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }
    if (this.has_localities) {
      if (this.localities_array.length === 0) {
        return;
      }
    }
    this.goToNext();
  }

}
