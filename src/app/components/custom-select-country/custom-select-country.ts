import { Component, EventEmitter, forwardRef, Input, Output, ViewChild } from '@angular/core';
import { COUNTRIES_DB, Country } from './countries';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR, ReactiveFormsModule } from '@angular/forms';
// import { IonicSelectableComponent } from 'ionic-selectable';
import { OrganizationService } from 'src/app/services/organization.service';
import { IonicSelectableComponent, IonicSelectableItemTemplateDirective, IonicSelectableValueTemplateDirective } from 'ionic-selectable';
import { IonItem, IonLabel, IonRow, IonCol } from "@ionic/angular/standalone";
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
export const CUSTOM_SELECT_COUNTRY_CONTROL_VALUE_ACCESSOR: any = {
  provide: NG_VALUE_ACCESSOR,
  useExisting: forwardRef(() => CustomSelectCountryComponent),
  multi: true,
};
/**
 * Generated class for the CustomSelectCountryComponent component.
 *
 * See https://angular.io/api/core/Component for more info on Angular
 * Components.
 */
@Component({
  selector: 'app-custom-select-country',
  templateUrl: './custom-select-country.html',
  styleUrls: ['./custom-select-country.scss'],
  providers: [CUSTOM_SELECT_COUNTRY_CONTROL_VALUE_ACCESSOR],
  standalone: true,
  imports: [
    CommonModule,
    IonicModule,
    IonicSelectableComponent,
    IonicSelectableValueTemplateDirective,
    IonicSelectableItemTemplateDirective
  ]
})
export class CustomSelectCountryComponent implements ControlValueAccessor {

  @Input() show_country_code: boolean = true;
  @Input() initial_item!: Country;
  @Input() label: string = '';
  @Input() return_value: 'all' | 'callingCode' | 'alpha3Code' | 'alpha2Code' = 'all';
  @Input() idOrganization!: number;
  @Input() preselected_country_code!: string;
  @Input() custom_class!: string;
  @Input() padding!: boolean;

  @Output() country_selected: EventEmitter<Country> = new EventEmitter<Country>();

  @ViewChild('select_country') mat_select_country!: IonicSelectableComponent;

  countries: Country[] = COUNTRIES_DB;

  constructor(
    private organization_service: OrganizationService
    // private api: ApiProvider
  ) {
  }

  ngOnInit() {
    if (this.show_country_code) {
      this.countries.map(x => {
        if (!x.name.includes(x.callingCode)) {
          x.name = `${x.name} (${x.callingCode})`
        }
      });
    }
    if (this.preselected_country_code) {
      const country = this.countries.find(x => x.callingCode === this.preselected_country_code);
      if (country) {
        this.initial_item = country;
        this.mat_select_country.value = this.initial_item;
        this.mat_select_country.writeValue(this.initial_item);
        this.onCountrySelected(this.initial_item);
      } else if (this.idOrganization) {
        this.getCountryForOrganization();
      } else {
        if (this.initial_item) {
          this.mat_select_country.value = this.initial_item;
          this.mat_select_country.writeValue(this.initial_item);

          // this.multi_select.writeValue(this.groups.filter(g => g.idGroup === activity.idGroupTeam)[0]);
          // this.multi_select_users.writeValue(group.members.filter(member => {
          //   return idGroupUsers.includes(member.idGroupUser);
          // }));
        } else {
          this.getCountry()
        }
      }
    } else if (this.idOrganization) {
      this.getCountryForOrganization();
    } else {
      if (this.initial_item) {
        this.mat_select_country.value = this.initial_item;
        this.mat_select_country.writeValue(this.initial_item);
      } else {
        this.getCountry()
      }
    }
  }

  async getCountryForOrganization() {
    const response = await this.organization_service.getCountryCode(this.idOrganization).catch(err => { return { country_code: undefined, country: undefined } }) as any;
    if (response.country_code) {
      let country;
      if (response.country) {
        country = this.countries.find(x => x.callingCode === response.country_code && x.alpha2Code === response.country);
        if (!country) {
          country = this.countries.find(x => x.callingCode === response.country_code);
        }
      } else {
        country = this.countries.find(x => x.callingCode === response.country_code);
      }
      if (country) {
        this.initial_item = country;
        this.mat_select_country.value = this.initial_item;
        this.mat_select_country.writeValue(this.initial_item);
        this.onCountrySelected(this.initial_item);
      }
    } else {
      this.getCountry();
    }
  }

  async getCountry() {
    const response = await fetch('https://api.ipregistry.co/?key=tf0krqck6pt0s2h5')
    const info = await response.json();

    const country_code = info.location.country.code;
    const country = this.countries.find(x => x.alpha2Code === country_code);
    if (country) {
      this.initial_item = country;
      this.mat_select_country.writeValue(this.initial_item);
      this.onCountrySelected(this.initial_item);
    }
  }

  //Placeholders for the callbacks which are later provided
  //by the Control Value Accessor
  // ControlValueAccessor Implementation
  onChange: any = () => { };
  onTouched: any = () => { };
  //From ControlValueAccessor interface
  writeValue(value: any) {

    if (value) {
      if ((typeof value) == 'string') {
        const country = this.countries.find(x => x.callingCode === value);
        if (country) {
          this.initial_item = country;
          this.mat_select_country.value = this.initial_item;
          this.mat_select_country.writeValue(this.initial_item);
        }
      } else {
        if (this.mat_select_country) {
          this.mat_select_country.value = value;
          this.mat_select_country.writeValue(value);
        }
      }
    }
  }

  //From ControlValueAccessor interface
  registerOnChange(fn: any) {
    this.onChange = fn;
  }

  //From ControlValueAccessor interface
  registerOnTouched(fn: any) {
    this.onTouched = fn;
  }

  onCountrySelected(event: Country) {
    // this.country_selected.emit(event);
    // this.icon_control.setValue(icon);
    if (this.return_value === 'all') {
      this.onTouched(event);
      this.onChange(event);
    } else {
      this.onTouched(event[this.return_value]);
      this.onChange(event[this.return_value]);
    }
  }
}
