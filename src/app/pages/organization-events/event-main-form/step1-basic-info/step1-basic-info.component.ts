import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { IonDatetime, IonModal } from '@ionic/angular';
import * as moment from 'moment-timezone';
import { meetingUrlValidator } from 'src/app/models/custom-validator.model';
import { EventService } from 'src/app/services/event.service';
import { UtilityService } from 'src/app/services/utility.service';

declare var google: any;
@Component({
  selector: 'app-step1-basic-info',
  templateUrl: './step1-basic-info.component.html',
  styleUrls: ['./step1-basic-info.component.scss'],
})
export class Step1BasicInfoComponent implements OnInit {

  @Input() form!: FormGroup;
  @Input() organization!: any;

  @Output() next = new EventEmitter<any>();

  events_to_generate!: number;

  days: { index: number; name: string; }[] = [
    { index: 0, name: 'S' },
    { index: 1, name: 'M' },
    { index: 2, name: 'T' },
    { index: 3, name: 'W' },
    { index: 4, name: 'T' },
    { index: 5, name: 'F' },
    { index: 6, name: 'S' },
  ];

  months: { index: number; name: string; }[] = [
    { index: 0, name: 'Jan' },
    { index: 1, name: 'Feb' },
    { index: 2, name: 'Mar' },
    { index: 3, name: 'Apr' },
    { index: 4, name: 'May' },
    { index: 5, name: 'Jun' },
    { index: 6, name: 'Jul' },
    { index: 7, name: 'Aug' },
    { index: 8, name: 'Sep' },
    { index: 9, name: 'Oct' },
    { index: 10, name: 'Nov' },
    { index: 11, name: 'Dec' },
  ];

  constructor(
    private form_builder: FormBuilder,
    private utility_service: UtilityService,
    private event_service: EventService
  ) { }

  ngOnInit() {
  }

  async calculateSize() {
    const basic_info = this.form.value;
    const payload: any = {
      basic_info
    };
    payload.basic_info.frequency_form.timezone = this.organization.timezone || moment.tz.guess();
    const size_time_response: any = await this.event_service.calculateSize(payload);
    const time_size = size_time_response.size;
    console.log(time_size);
    this.events_to_generate = time_size;
  }

  get is_recurrent(): boolean { return this.form.get('repeat_frequency')?.value !== 'only_once' };
  get is_in_address(): boolean { return this.form.get('location_place')?.value === 'address' };

  get is_site_type_selected(): boolean {
    if (!this.is_in_address) {
      if (this.location_form.get('site_type')?.value) {
        this.location_form.get('link_site')?.enable();
        this.location_form.get('instructions')?.enable();
      } else {
        this.location_form.get('link_site')?.disable();
        this.location_form.get('instructions')?.disable();
      }
    }
    return false;
  };

  get frequency_form(): FormGroup {
    return this.form.get('frequency_form') as FormGroup;
  }
  get location_form(): FormGroup {
    return this.form.get('location_info') as FormGroup;
  }

  get custom_form(): FormGroup {
    return this.frequency_form.get('custom') as FormGroup;
  }

  get custom_dates_array(): FormArray {
    if (this.custom_form.get('custom_dates')) {
      return this.custom_form.get('custom_dates') as FormArray;
    }
    return new FormArray<any>([]);
  }

  get granularity_name(): string {
    if (this.custom_form) {
      let granularity;
      const frequency: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom' = this.custom_form.get('frequency')?.value;
      if (frequency == 'daily') {
        granularity = 'day';
      } else if (frequency == 'weekly') {
        granularity = 'week';
      } else if (frequency == 'monthly') {
        granularity = 'month';
      } else if (frequency == 'yearly') {
        granularity = 'year';
      } else {
        granularity = '';
      }
      const every = this.custom_form.get('every')?.value;
      granularity = every > 1 ? `${granularity}s` : granularity;
      return granularity;
    }
    return '';
  }

  get never_setup(): string {
    let granularity = 'year';
    let years = 5;
    if (this.custom_form) {
      const frequency: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom' = this.custom_form.get('frequency')?.value;
      if (frequency == 'daily') {
        years = 1;
      } else if (frequency == 'weekly') {
        years = 2;
      } else if (frequency == 'monthly') {
        years = 4;
      }
    } else {
      const frequency: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom' = this.frequency_form.get('frequency')?.value;
      if (frequency == 'daily') {
        years = 1;
      } else if (frequency == 'weekly') {
        years = 2;
      } else if (frequency == 'monthly') {
        years = 4;
      }
    }
    if (years > 1) {
      granularity = `${granularity}s`;
    }
    return `${years} ${granularity}`;
  }

  customCounterFormatter(inputLength: number, maxLength: number) {
    return `${maxLength - inputLength} characters remaining`;
  }


  goToNext() {
    this.next.emit();
  }

  setLocationControls() {
    const location_place = this.form.get('location_place')?.value;
    if (location_place === 'address') {
      this.form.setControl('location_info', new FormGroup({
        full_address: new FormControl('', [Validators.required]),
        same_as_church: new FormControl(false),
        city: new FormControl(''),
        country: new FormControl(''),
        lat: new FormControl(''),
        lng: new FormControl(''),
        state: new FormControl(''),
        street: new FormControl(''),
        zip_code: new FormControl(''),
        url: new FormControl(''),
        place_id: new FormControl('')
      }));
    } else if (location_place === 'virtual') {
      this.form.setControl('location_info', new FormGroup({
        site_type: new FormControl('', [Validators.required]),
        link_site: new FormControl(undefined, [Validators.required, meetingUrlValidator()]),
        instructions: new FormControl('')
      }));
    }
  }



  async setValueFormat(datetime_modal: IonModal, key: string) {
    // ion_datetime.confirm();
    let entry_format = 'YYYY-MM-DD';
    let output_format = 'MMM. DD, YYYY';

    if (!key.endsWith('date')) {
      // means time format
      entry_format = 'HH:mm';
      output_format = 'hh:mm A';
    }
    const original_value = this.frequency_form.get(key)?.value;
    const value = moment(this.frequency_form.get(key)?.value, entry_format);

    this.frequency_form.get(`${key}_text`)?.setValue(value.format(output_format));
    if (key === 'event_date') {
      this.verifyStartDate()
    }
    await datetime_modal.dismiss();

  }

  async setCustomValueFormat(form: AbstractControl, datetime_modal: IonModal, key: string) {
    // ion_datetime.confirm();
    let entry_format = 'YYYY-MM-DD';
    let output_format = 'MMM. DD, YYYY';

    if (!key.endsWith('date') && key !== 'repeat_until') {
      // means time format
      entry_format = 'HH:mm';
      output_format = 'hh:mm A';
    }
    const original_value = form.get(key)?.value;
    const value = moment(form.get(key)?.value, entry_format);

    form.get(`${key}_text`)?.setValue(value.format(output_format));
    await datetime_modal.dismiss();
    this.calculateSize();
  }

  checkValid(is_valid: boolean | undefined) {
    console.log(is_valid);
    if (is_valid) {

      this.calculateSize();
    }
  }

  handleRepeat(event: any) {
    this.form.get('repeat')?.setValue(this.is_recurrent);
    if (this.is_recurrent) {
      this.frequency_form.addControl('frequency', new FormControl('weekly'))
      this.frequency_form.addControl('ends_on', new FormControl('never'))
    } else {
      this.frequency_form.removeControl('frequency');
      this.frequency_form.removeControl('ends_on');
      this.frequency_form.removeControl('repeat_until');
      this.frequency_form.removeControl('repeat_count');
      this.frequency_form.removeControl('custom');
    }
    this.calculateSize();
  }

  handleFrequency() {
    const frequency: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom' = this.frequency_form.get('frequency')?.value;
    if (frequency !== 'custom') {
      this.frequency_form.removeControl('custom');
      this.calculateSize();
    } else {
      const custom_settings = this.form_builder.group({
        frequency: new FormControl('weekly'),
        // repeat_count: new FormControl(1, [Validators.required, Validators.min(1), Validators.max(100)])
      })
      this.frequency_form.addControl('custom', custom_settings);
      this.handleCustomFrequency();
    }
  }

  handleCustomFrequency() {
    const frequency: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom' = this.custom_form.get('frequency')?.value;
    let every_control: FormControl;
    const validators: ValidatorFn[] = [];
    if (frequency !== 'custom') {
      validators.push(Validators.required);
      validators.push(Validators.min(1));
      if (frequency === 'daily') {
        validators.push(Validators.max(60));
      } else if (frequency === 'weekly') {
        validators.push(Validators.max(52));
        const get_actual_day = this.frequency_form.get('event_date')?.value;
        let day: number;
        if (get_actual_day) {
          day = moment(get_actual_day).day();
        } else {
          day = moment().day();
        }
        const values = [];
        values.push(day);
        this.custom_form.addControl('active_days', new FormControl(values));
      } else if (frequency === 'monthly') {
        validators.push(Validators.max(36));
        if (this.custom_form.get('custom_every')) {
          this.custom_form.get('custom_every')?.setValue('each');
        } else {
          this.custom_form.addControl('custom_every', new FormControl('each'));
        }
      } else {
        // yearly
        validators.push(Validators.max(1));
        // const get_actual_day = this.form.get('event_date')?.value;
        const get_actual_day = this.form.get('event_date')?.value;
        let day: number;
        if (get_actual_day) {
          day = moment(get_actual_day).month();
        } else {
          day = moment().month();
        }
        const values = [];
        values.push(day);
        this.custom_form.addControl('active_months', new FormControl(values));
        if (this.custom_form.get('custom_every')) {
          this.custom_form.get('custom_every')?.setValue('each');
        } else {
          this.custom_form.addControl('custom_every', new FormControl('each'));
        }
      }
      if (frequency != 'weekly') {
        this.custom_form.removeControl('active_days');
      }
      if (frequency != 'monthly') {
        this.custom_form.removeControl('position');
        this.custom_form.removeControl('granularity');
      }
      if (frequency != 'yearly') {
        this.custom_form.removeControl('active_months');
      }
      if (frequency != 'monthly' && frequency != 'yearly') {
        this.custom_form.removeControl('custom_every');
      }
      every_control = new FormControl(1, validators);
      if (this.custom_form.get('every')) {
        this.custom_form.get('every')?.setValidators(validators);
        if (frequency === 'yearly') {
          this.custom_form.get('every')?.setValue(1);
        }
      } else {
        this.custom_form.addControl('every', every_control);
      }
      this.custom_form.removeControl('custom_dates');
      this.custom_form.removeControl('each_date_has_time');
      this.calculateSize();
    } else {
      this.custom_form.addControl('custom_dates', new FormArray([]));
      this.addCustomDate();
      this.custom_form.addControl('each_date_has_time', new FormControl(false))
      this.custom_form.removeControl('every');
      this.custom_form.removeControl('active_days');
      this.custom_form.removeControl('custom_every');
      this.custom_form.removeControl('position');
      this.custom_form.removeControl('granularity');
      this.custom_form.removeControl('active_months');
      this.calculateSize();
    }
  }

  addCustomDate() {
    const form_array: FormArray = this.custom_dates_array;
    const group: FormGroup = this.form_builder.group({
      date: new FormControl(moment().format('YYYY-MM-DD')),
      start_time: new FormControl('13:00'),
      end_time: new FormControl('14:00'),
      date_text: new FormControl(moment().format('MMM. DD, YYYY')),
      start_time_text: new FormControl('01:00 PM'),
      end_time_text: new FormControl('02:00 PM'),
    });
    form_array.push(group);
  }


  removeCustomDate(index: number) {
    this.custom_dates_array.removeAt(index);
  }

  isActiveItem(search_value: number, control_name: 'active_days' | 'active_months') {
    const form_group = this.custom_form.get(control_name);
    if (form_group) {
      const active_day: number[] = form_group.value;
      return active_day.includes(search_value);
    }
    return false;
  }

  toggleItem(index_day: number, control_name: 'active_days' | 'active_months') {
    const form_group = this.custom_form.get(control_name);
    if (form_group) {
      const active_item: number[] = form_group.value;
      if (active_item.includes(index_day)) {
        const index_of = active_item.indexOf(index_day);
        active_item.splice(index_of, 1);
        form_group.setValue(active_item);
      } else {
        active_item.push(index_day);
      }
    }
    this.calculateSize();
  }

  getDayForDate(): number {
    // const event_date = this.frequency_form.get('event_date')?.value;
    const event_date = this.frequency_form.get('event_date')?.value;
    if (event_date) {
      return moment(event_date).date();
    }
    return 0;
  }

  getDateName(override_value?: number) {
    let date: number;
    if (override_value) {
      date = override_value;
    } else {
      date = this.getDayForDate();
    }

    if (date) {
      if (date == 1) {
        return `1st`;
      } else if (date == 2) {
        return `2nd`;
      } else if (date == 3) {
        return `3rd`;
      } else {
        return `${date}th`;
      }
    }
    return '';
  }

  handleCustomEvery() {
    const every: 'each' | 'on_date' = this.custom_form.get('custom_every')?.value;
    if (every != 'each') {
      this.custom_form.addControl('position', new FormControl('first'));
      this.custom_form.addControl('granularity', new FormControl('day'));
      if (this.custom_form.get('frequency')?.value === 'yearly') {
        this.custom_form.get('position')?.setValue(every);
      }
    } else {
      this.custom_form.removeControl('position');
      this.custom_form.removeControl('granularity');
    }
    this.calculateSize();
  }

  setEnding() {
    const ends_on: 'never' | 'after' | 'on_date' = this.frequency_form.get('ends_on')?.value;
    if (ends_on != 'never') {
      if (ends_on === 'after') {
        this.frequency_form.addControl('repeat_count', new FormControl(1, [Validators.required, Validators.min(1), Validators.max(100)]));
        this.frequency_form.removeControl('repeat_until');
        this.frequency_form.removeControl('repeat_until_text');
      } else {
        this.frequency_form.addControl('repeat_until', new FormControl(moment.tz().format('YYYY-MM-DD'), [Validators.required]));
        this.frequency_form.addControl('repeat_until_text', new FormControl(moment.tz().format('MMM. DD, YYYY'), [Validators.required]));
        this.frequency_form.removeControl('repeat_count');
      }
    } else {
      this.frequency_form.removeControl('repeat_until');
      this.frequency_form.removeControl('repeat_until_text');
      this.frequency_form.removeControl('repeat_count');
    }
    this.calculateSize();
  }

  verifyStartDate() {
    const event_date = this.frequency_form.get('event_date')?.value;
    if (this.frequency_form.get('repeat_until')) {
      const ends_on = this.frequency_form.get('repeat_until')?.value;
      const ends_before = moment(ends_on).isBefore(event_date, 'day');
      if (ends_before) {
        this.frequency_form.get('repeat_until')?.setValue(event_date);
        this.frequency_form.get('repeat_until_text')?.setValue(moment(event_date).format('MMM. DD, YYYY'));
        // this.settings_form.setControl('repeat_until', new FormControl(moment.tz().format('YYYY-MM-DD'), [Validators.required]));
      }
    }
    if (this.frequency_form.get('date_end')) {
      const ends_on = this.frequency_form.get('date_end')?.value;
      const ends_before = moment(ends_on).isBefore(event_date, 'day');
      if (ends_before) {
        this.frequency_form.get('date_end')?.setValue(event_date);
      }
    }
  }

  setSameAddress() {
    const is_same_address = this.location_form.get('same_as_church')?.value;
    const map_items = ['street', 'city', 'state', 'country', 'zip_code', 'lat', 'lng', 'full_address'];
    if (is_same_address) {
      // this.location_form.get('full_address')?.disable({
      //   emitEvent: true
      // });
      map_items.forEach((item) => {
        this.location_form.get(item)?.setValue(this.organization[item]);
        console.log(item, this.organization[item]);
      });
      console.log(this.location_form);

    } else {
      // this.location_form.get('full_address')?.enable();
      map_items.forEach((item) => {
        this.location_form.get(item)?.setValue('');
      });
    }
  }

  setAddress(event: any) {
    const map_items = ['street', 'city', 'state', 'country', 'zip_code', 'lat', 'lng', 'full_address', 'url', 'place_id'];
    map_items.forEach((item) => {
      this.location_form.get(item)?.setValue(event[item]);
    });
  }

  submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.utility_service.toast('Please fill all the required fields', 'bottom', 1500, 'error-toast');
      return;
    }
    this.next.emit('');
  }

}
