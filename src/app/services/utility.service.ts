import { Injectable } from '@angular/core';
import { FormArray } from '@angular/forms';
import { AlertController, AlertOptions, ToastButton, ToastController } from '@ionic/angular';
import { AddressModel } from '../models/address.model';
import { MIME_TYPES } from './camera.service';
import * as CryptoJS from 'crypto-js';
@Injectable({
  providedIn: 'root'
})
export class UtilityService {

  testing: boolean = false;

  constructor(
    private toast_ctrl: ToastController,
    private alert_ctrl: AlertController
  ) {
    const currentDomain: string = window.location.host;
    this.testing = currentDomain == 'localhost:8100' || currentDomain == 'app-beta.samson-manage.com';
  }

  async toast(
    message: string,
    position: 'top' | 'middle' | 'bottom',
    duration: number = 1500,
    cssClass: 'toast-custom' | 'error-toast' = 'toast-custom',
    animated: boolean = true,
    buttons: ToastButton[] = []
  ) {
    const toast = await this.toast_ctrl.create({
      message,
      duration,
      position,
      cssClass,
      animated,
      buttons: buttons
    });

    await toast.present();
    return toast;
  }


  async confirm(alert_options: AlertOptions = {
    header: 'Are you sure?',
    message: 'Please confirm you want to delete this element'
  }, cancel_text: string = 'Cancel', confirm_text: string = 'Confirm') {
    alert_options.backdropDismiss = false;
    alert_options.cssClass = 'custom-confirm-alert';
    alert_options.buttons = [
      {
        text: cancel_text,
        role: 'cancel',
        cssClass: 'alert-button-cancel',
        handler: () => {
          alert.dismiss({ response: false });
        },
      },
      {
        text: confirm_text,
        role: 'confirm',
        cssClass: 'alert-button-confirm',
        handler: () => {
          alert.dismiss({ response: true });
        },
      },
    ]
    const alert = await this.alert_ctrl.create(alert_options);

    await alert.present();
    const response = await alert.onDidDismiss();
    console.log(response);

    return response.role !== 'cancel';
  }

  reorderFromArray(form_array: FormArray, from: number, to: number): void {
    // The `from` and `to` properties contain the index of the item
    // when the drag started and ended, respectively
    const control = form_array.at(from);
    form_array.removeAt(from);
    form_array.insert(to, control);
    // Finish the reorder and position the item in the DOM based on
    // where the gesture ended. This method can also be called directly
    // by the reorder group
  }

  getAddress(place: google.maps.places.PlaceResult) {
    let address1 = "";
    let postcode = "";
    const address: AddressModel = {}
    for (const component of place.address_components as google.maps.GeocoderAddressComponent[]) {
      const componentType = component.types[0];
      switch (componentType) {
        case "street_number": {
          address1 = `${component.long_name} ${address1}`;
          break;
        }

        case "route": {
          address1 += component.long_name;
          break;
        }

        case "postal_code": {
          postcode = `${component.long_name}${postcode}`;
          break;
        }

        case "postal_code_suffix": {
          postcode = `${postcode}-${component.long_name}`;
          break;
        }

        case "locality":
          address.city = component.long_name;
          break;

        case "administrative_area_level_1": {
          address.state = component.short_name;
          break;
        }

        case "country":
          address.country = component.short_name;
          break;
      }
    }
    address.street = address1;
    address.zip_code = postcode;
    address.full_address = this.formatFullAddress(address, ['street', 'city', 'state', 'country', 'zip_code']);
    address.lat = place.geometry?.location?.lat();
    address.lng = place.geometry?.location?.lng();
    address.url = place.url;
    address.place_id = place.place_id;
    return address;
  }

  formatFullAddress(address: AddressModel, keys: string[]): string {
    let full_address = ``;
    keys.forEach((key, index) => {
      if ((address as any)[key]) {
        if (index === 0) {
          full_address = `${(address as any)[key]}`
        } else {
          full_address = `${full_address}, ${(address as any)[key]}`
        }
      }
    });
    return full_address;
  }

  public getRandomName(length: number = 32): string {
    let result = '';
    let characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let charactersLength = characters.length;
    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
  }

  public static getRandomName(length: number = 32): string {
    let result = '';
    let characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let charactersLength = characters.length;
    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
  }

  getFileExtensionFromMimeType(mime_type: string) {
    if (MIME_TYPES.hasOwnProperty(mime_type)) {
      return (MIME_TYPES as any)[mime_type];
    } else {
      return null; // MIME type not found
    }
  }

}
