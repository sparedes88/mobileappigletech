import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, ChildActivationEnd, NavigationExtras } from '@angular/router';
import { IonBreadcrumb, IonModal, IonProgressBar, NavController } from '@ionic/angular';
import * as moment from 'moment-timezone';
import { EventFile } from 'src/app/models/event.model';
import { EventService } from 'src/app/services/event.service';
import { OrganizationService } from 'src/app/services/organization.service';
import { ImageData, UploadService } from 'src/app/services/upload.service';

export enum MainFormStep {
  'basic_info' = 'basic_info',
  'details' = 'details',
  'register' = 'register',
  'publish' = 'publish',
}
@Component({
  selector: 'app-event-main-form',
  templateUrl: './event-main-form.component.html',
  styleUrls: ['./event-main-form.component.scss'],
})
export class EventMainFormComponent implements OnInit {

  @Input() idOrganization: number;

  @ViewChild('progress_bar') progress_bar!: IonProgressBar;
  @ViewChild('modal_progress_bar') modal_progress_bar!: IonModal;
  @ViewChild('breadcrumb_to_back') breadcrumb_to_back!: IonBreadcrumb;

  organization: any;
  is_nav: boolean = false;
  is_open: boolean = false;
  finish_upload: boolean = false;

  track_info: {
    message: string;
    progress: number;
    wait_time: number;
  } = {
      message: 'Calculating size...',
      progress: 0,
      wait_time: 0
    };

  main_form: FormGroup = this.form_builder.group({
    step: ['basic_info', Validators.required],
    basic_info: new FormGroup({
      title: new FormControl('Test', [Validators.required]),
      group: new FormControl([]),
      repeat_frequency: new FormControl('only_once'),
      repeat: new FormControl(false),
      frequency_form: new FormGroup({
        start_date: new FormControl(moment.tz().format('YYYY-MM-DD')),
        start_time: new FormControl('14:00'),
        end_date: new FormControl(moment.tz().format('YYYY-MM-DD')),
        end_time: new FormControl('15:00'),
        start_date_text: new FormControl(moment.tz().format('MMM. DD, YYYY')),
        start_time_text: new FormControl('02:00 PM'),
        end_date_text: new FormControl(moment.tz().format('MMM. DD, YYYY')),
        end_time_text: new FormControl('03:00 PM'),
      }),
      location_place: new FormControl('address'),
      location_info: new FormGroup({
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
      })
    }),
    details: new FormGroup({
      picture_info: new FormGroup({
        img_file: new FormControl(),
        temp_src: new FormControl(undefined),
        has_been_sanitize: new FormControl(false),
        y_position: new FormControl(50, [Validators.required]),
        x_position: new FormControl(50, [Validators.required]),
        zoom: new FormControl(1, [Validators.required]),
        aspect_ratio: new FormControl(1, [Validators.required]),
        is_editing: new FormControl(false)
      }),
      short_description: new FormControl('TEst', [Validators.required]),
      description_items: new FormArray([])
    }),
    register: new FormGroup({
      want_register: new FormControl(false, [Validators.required]),
      has_localities: new FormControl(false, [Validators.required]),
      ticket_cost: new FormControl(0, [])
    }),
    publish: new FormGroup({
      who_can_view: new FormControl('public', [Validators.required]),
      want_publish: new FormControl('publish', [Validators.required]),
    }),
  });

  get event_preview() {
    const value = this.main_form.value;
    value.basic_info.location_info.location_place = value.basic_info.location_place;
    const prev = {
      name: value.basic_info.title,
      file_info: {
        src_path: value.details.picture_info.temp_src,
        y_position: value.details.picture_info.y_position,
        x_position: value.details.picture_info.x_position,
        zoom: value.details.picture_info.zoom,
        aspect_ratio: value.details.picture_info.aspect_ratio
      },
      description: value.details.short_description,
      short_description: value.details.short_description,
      description_items: value.details.description_items,
      localities: value.register.has_localities ? value.register.localities : [],
      ticket_cost: 0,
      location_info: value.basic_info.location_info,
      start_date: `${value.basic_info.frequency_form.start_date} ${value.basic_info.frequency_form.start_time}`,
      timezone: this.organization.timezone || moment.tz.guess()
    }
    return prev;
  }

  constructor(
    private activated_route: ActivatedRoute,
    private form_builder: FormBuilder,
    private router: Router,
    private organization_service: OrganizationService,
    private event_service: EventService,
    private upload_service: UploadService,
    private nav_ctrl: NavController
  ) {
    this.idOrganization = Number(this.activated_route.snapshot.paramMap.get('idOrganization'));
    if (this.activated_route.snapshot.routeConfig?.path === 'new') {
      if (this.activated_route.snapshot.fragment !== 'basic_info') {

        const navigationExtras: NavigationExtras = {
          fragment: MainFormStep.basic_info
        };
        this.router.navigate([], navigationExtras);
      }
    }
  }

  ngOnInit() {
    this.router.events.subscribe(event => {
      if (event instanceof ChildActivationEnd) {
        if (event.snapshot.fragment === MainFormStep.details && this.main_form.get('basic_info')?.invalid) {
          this.navigateTo(MainFormStep.basic_info);
        } else if (event.snapshot.fragment === MainFormStep.register
          && this.main_form.get('basic_info')?.invalid
          && this.main_form.get('details')?.invalid) {
          this.navigateTo(MainFormStep.details);
        } else if (event.snapshot.fragment === MainFormStep.publish
          && this.main_form.get('basic_info')?.invalid
          && this.main_form.get('details')?.invalid
          && this.main_form.get('register')?.invalid) {
          this.navigateTo(MainFormStep.register);
        } else {
          this.main_form.get('step')?.setValue(event.snapshot.fragment);
        }
      }
    });
    this.getOrganization();
  }

  async getOrganization() {
    const response = await this.organization_service.getOrganization(this.idOrganization)
      .catch(error => {
        console.error(error);
        return;
      });
    if (response) {
      this.organization = response.organization;
    }
  }

  navigateTo(fragment: string) {
    const navigationExtras: NavigationExtras = {
      fragment
    };
    this.router.navigate([], navigationExtras);
  }

  isActive(form_key: string) {
    return this.main_form.get('step')?.value === form_key;
  }

  getFormGroup(form_key: string): FormGroup {
    return this.main_form.get(form_key) as FormGroup;
  }

  goToNext(form_key: string) {
    this.main_form.get('step')?.setValue(form_key);
    this.navigateTo(form_key);
  }


  async submit_original() {
    await this.modal_progress_bar.present();
    const payload = this.main_form.value;
    payload.basic_info.frequency_form.timezone = this.organization.timezone || moment.tz.guess();

    let has_picture_file = payload.details.picture_info.img_file;
    const files: File[] = [];
    if (has_picture_file) {
      files.push(payload.details.picture_info.img_file)
    }
    const has_image_items = payload.details.description_items.find((x: any) => x.idDescriptionType === 2);
    let image_items = [];
    if (has_image_items) {
      image_items = payload.details.description_items.filter((x: any) => x.idDescriptionType === 2);
      for (const item of image_items) {
        if (item.file) {
          // calculate size
          files.push(item.file)
        }
      }
    }

    const size_time_response: any = await this.event_service.calculateSize(payload);
    const time_size = size_time_response.size;
    const waiting_time_per_call = 75;
    let time = time_size * waiting_time_per_call;
    console.log(time);
    setTimeout(() => {
      if (time_size > 1) {
        this.track_info.message = `Creating ${time_size} events...`
      } else {
        this.track_info.message = `Creating event...`
      }
      setTimeout(() => {
        //part 1
        const progress = 0.20;
        let upload_size = 0; // Increment by 1KB for demonstration
        let event = 1;
        const uploadInterval = setInterval(() => {
          // Simulate progress by incrementing uploadedSize
          upload_size += progress / time_size; // Increment by 1KB for demonstration
          console.log(upload_size);

          // Check if upload is complete
          if (time_size > 1) {
            this.track_info.message = `Creating... (${event}/${time_size})`;
          }
          this.progress_bar.value = upload_size;
          this.track_info.progress = this.progress_bar.value;
          event++;
          if (upload_size >= progress) {
            clearInterval(uploadInterval);
            if (files.length > 0) {
              this.track_info.message = `Uploading ${files.length} files...`
            } else {
              this.track_info.message = `Saving locations...`
            }
          }
        }, waiting_time_per_call);
        setTimeout(async () => {
          console.log(this.main_form.value);
          console.log(this.event_preview);
          if (files.length > 0) {
            await this.upload_service.upload__with_progress_old(files, this.idOrganization, this.organization.topic, this.progress_bar, 0.5, this.track_info);
          } else {
            const response = await this.event_service.addEvents(payload);
            console.log(response);
            this.progress_bar.value += 0.5;
            this.track_info.progress = this.progress_bar.value;
          }
          this.track_info = {
            progress: 1,
            message: 'Finished',
            wait_time: 0
          }
          setTimeout(() => {
            this.finish_upload = true;
            this.modal_progress_bar.dismiss();
            setTimeout(() => {
              this.track_info = {
                progress: 0,
                message: 'Calculating size...',
                wait_time: 0
              }
            }, 200);
          }, 1000);
        }, time);
      }, 500);
    }, 500);
  }

  getPayload() {
    const payload = this.main_form.value;
    payload.idOrganization = this.idOrganization;
    payload.basic_info.frequency_form.timezone = this.organization.timezone || moment.tz.guess();
    return payload;
  }

  async submit() {
    await this.modal_progress_bar.present();
    const payload = this.getPayload();
    this.track_info.message = 'Calculating size...';
    this.track_info.wait_time = 500;
    setTimeout(await this.calculateSize, this.track_info.wait_time, payload);

  }

  async back() {
    this.nav_ctrl.navigateBack(`/${this.idOrganization}/events`)
  }


  calculateSize = async (payload: any) => {
    console.log(payload);
    payload.process_part = 1;
    const size_time_response: any = await this.event_service.addEvents(payload);
    const events_to_generate = size_time_response.size;
    this.track_info.progress += 0.05;
    // This already has  a 500 timeout.
    this.track_info.wait_time += 500;
    if (events_to_generate > 1) {
      this.track_info.message = `Creating ${events_to_generate} events...`
    } else {
      this.track_info.message = `Creating event...`
    }
    setTimeout(await this.startToGenerate, this.track_info.wait_time, events_to_generate, payload);

  }

  startToGenerate = async (events_to_generate: number, payload: any) => {
    payload.process_part = 2;
    const waiting_time_per_call = 45;
    this.track_info.progress += 0.05;
    let waiting_time = events_to_generate * waiting_time_per_call;
    this.track_info.wait_time = waiting_time;
    payload.wait_time = waiting_time;
    const quick_response: any = await this.event_service.addEvents(payload)
      .catch(error => {
        console.error(error);
      });
    if (quick_response) {
      payload.idGroupEventSetting = quick_response.idGroupEventSetting;
    }

    const prev_value = this.track_info.progress;
    const progress_to_advance = 0.20;
    let upload_size = 0; // Increment by 1KB for demonstration
    let event = 1;
    // simulating wait time
    const uploadInterval = setInterval(() => {
      // Simulate progress by incrementing uploadedSize
      upload_size += progress_to_advance / events_to_generate; // Increment by 1KB for demonstration
      console.log(upload_size);

      // Check if upload is complete
      if (events_to_generate > 1) {
        this.track_info.message = `Creating... (${event}/${events_to_generate})`;
      }
      this.track_info.progress = prev_value + upload_size;
      // this.progress_bar.value = upload_size;
      if (event < events_to_generate) {
        event++;
      }
      if (upload_size >= progress_to_advance) {
        this.track_info.progress = prev_value + progress_to_advance;
        console.log(payload);

        clearInterval(uploadInterval);
      }
    }, waiting_time_per_call);
    setTimeout(await this.uploadFiles, this.track_info.wait_time, payload);
  }

  uploadFiles = async (payload: any) => {
    payload.process_part = 3;
    const elements_array: EventFile[] = [];

    const image_data: ImageData = {
      idOrganization: this.idOrganization,
      topic: this.organization.topic,
      path: 'events',
      created_by: 78, //replace later with logic,
      total_size: 0
    }

    let has_picture_file = payload.details.picture_info.img_file;
    if (has_picture_file) {
      const event_file: EventFile = {
        file: payload.details.picture_info.img_file,
        element: payload.details.picture_info,
        element_type: 'picture',
        file_size: payload.details.picture_info.img_file.size
      }
      elements_array.push(event_file);
      image_data.total_size += event_file.file_size;
    }
    const image_items = payload.details.description_items.filter((x: any) => x.idDescriptionType === 2);
    for (const item of image_items) {
      if (item.file) {
        // calculate size
        const index = payload.details.description_items.indexOf(item);
        item.index = index;
        const event_file: EventFile = {
          file: item.file,
          element: item,
          element_type: 'container',
          file_size: item.file.size,
          index
        }
        elements_array.push(event_file);
        image_data.total_size += event_file.file_size;
      }
    }

    const progress_to_advance = 0.40;
    if (elements_array.length > 0) {
      this.track_info.message = `Uploading ${elements_array.length} files...`
      await this.upload_service.upload_with_progress(elements_array, image_data, progress_to_advance, this.track_info);
      // payload.files_info = elements_array;
      const picture_resource_id = elements_array.find(x => x.element_type === 'picture');
      if (picture_resource_id) {
        payload.details.picture_info.idResource = picture_resource_id.idResource;
      }
      elements_array.filter(x => x.element_type === 'container').forEach(x => {
        console.log(x);
        if (x.index) {
          payload.details.description_items[x.index].idResource = x.idResource;
        }
      });
      this.track_info.message = `Saving description...`
      this.track_info.wait_time = 0;
    } else {
      this.track_info.message = `Saving description...`
      this.track_info.progress += progress_to_advance;
      this.track_info.wait_time = 800;
    }
    await this.event_service.addEvents(payload);
    this.track_info.progress += 0.1;
    setTimeout(await this.savingLocations, this.track_info.wait_time, payload);
  }

  savingLocations = async (payload: any) => {
    payload.process_part = 4;
    const progress_to_advance = 0.10;
    let waiting_time_per_call = 0;
    let waiting_time = 300;
    if (payload.register.has_localities) {
      if (payload.register.localities.length === 1) {
        this.track_info.message = `Saving location...`
      } else {
        this.track_info.message = `Saving locations...`
        waiting_time_per_call = 100;
        waiting_time += 300;
      }
      waiting_time += payload.register.localities.length * waiting_time_per_call;
    }
    this.track_info.wait_time = waiting_time;
    payload.wait_time = waiting_time;
    this.event_service.addEvents(payload).then(response => {
      console.log('END Locations');
    });
    const prev_value = this.track_info.progress;
    let upload_size = 0;
    let location = 1;
    if (payload.register.has_localities) {
      const locations_to_save = payload.register.localities.length;
      // simulating wait time
      const uploadInterval = setInterval(() => {
        // Simulate progress by incrementing uploadedSize
        upload_size += progress_to_advance / locations_to_save; // Increment by 1KB for demonstration
        console.log(upload_size);

        // Check if upload is complete
        if (locations_to_save > 1) {
          this.track_info.message = `Creating... (${location}/${locations_to_save})`;
        }
        this.track_info.progress = prev_value + upload_size;
        // this.progress_bar.value = upload_size;
        if (location < locations_to_save) {
          location++;
        }
        if (upload_size >= progress_to_advance) {
          this.track_info.progress = prev_value + progress_to_advance;
          clearInterval(uploadInterval);
          waiting_time = 800;
          console.log('Finished interval');
        }
      }, waiting_time_per_call);
    }
    setTimeout(() => {
      this.track_info.wait_time = waiting_time;
      console.log('Before Finished');
      console.log(this.track_info.wait_time);
      setTimeout(this.finish, this.track_info.wait_time, payload);
    }, waiting_time);
  }

  finish = async () => {
    this.track_info.progress = 1;
    this.track_info.message = 'All done!';
    // await this.router.navigate(['/'], {})
    setTimeout(() => {
      this.finish_upload = true;
      this.modal_progress_bar.dismiss();
      this.modal_progress_bar.onDidDismiss().then((progress) => {
        this.nav_ctrl.navigateBack(`/${this.idOrganization}/events`).then(() => {});
        this.track_info.progress = 0;
        this.track_info.message = 'Calculating size...';
      });
    }, 2000);
  }

  setOpen(is_open: boolean) {
    this.is_open = is_open;
  }

}
