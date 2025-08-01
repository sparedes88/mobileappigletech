import { DecimalPipe } from '@angular/common';
import { AfterContentInit, ChangeDetectorRef, Component, ElementRef, Input, NgZone, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActionSheetController, ActionSheetOptions, IonItem } from '@ionic/angular';

@Component({
  selector: 'app-locality-form',
  templateUrl: './locality-form.component.html',
  styleUrls: ['./locality-form.component.scss'],
})
export class LocalityFormComponent implements OnInit, AfterContentInit {

  @ViewChild('info_item') info_item!: any;

  @Input() id!: string;
  @Input() parent_query_id: string = 'app-event-main-form';
  @Input() form!: FormGroup | AbstractControl;
  @Input() copy_form!: FormGroup;

  can_closed: boolean = false;

  presentingElement: any = null;

  constructor(
    private form_builder: FormBuilder,
    private action_sheet_ctrl: ActionSheetController,
    private decimal_pipe: DecimalPipe
  ) { }

  get ticket_cost() {
    if (this.form.get('cost')?.value === 0 || !this.form.get('cost')?.value) {
      return 'Free';
    } else {
      return `$${this.decimal_pipe.transform(this.form.get('cost')?.value, '1.2-2')}`;
    }
  }

  ngOnInit() {
    this.presentingElement = document.querySelector(this.parent_query_id);
    // const formGroupValue = this.form.value;
    this.copy_form = new FormGroup({
      'name': new FormControl('', [Validators.required, Validators.maxLength(75)]),
      'cost': new FormControl(0, [Validators.min(0)]),
      'max_guests_allowed': new FormControl(0, [Validators.min(0)]),
      'description': new FormControl('', [Validators.maxLength(1000)]),
      'first_run': new FormControl(true, [])
    });
    this.copy_form.patchValue(this.form.value);
  }

  ngAfterContentInit(): void {
    setTimeout(() => {
      if (this.copy_form.get('first_run')?.value) {
        this.info_item.el.click();
        this.copy_form.get('first_run')?.setValue(false);
      }
    }, 100);
  }

  customCounterFormatter(inputLength: number, maxLength: number) {
    return `${maxLength - inputLength} characters remaining`;
  }

  submit() {
    this.can_closed = true;
  }

  onWillPresent() {
    this.can_closed = false;
  }

  canDismiss = async () => {
    if (this.can_closed) {
      // Checks for the override flag to return early if we can dismiss the overlay immediately
      this.form.patchValue(this.copy_form.value);
      return true;
    }
    if (!this.copy_form.dirty) {
      return true;
    }
    const actionSheet = await this.action_sheet_ctrl.create({
      header: 'Are you sure?',
      subHeader: 'Yor changes will be lost',
      buttons: [
        {
          text: 'Yes',
          role: 'confirm',
        },
        {
          text: 'No',
          role: 'cancel',
        },
      ],
    });

    actionSheet.present();

    const { role } = await actionSheet.onWillDismiss();

    return role === 'confirm';
  };
}
