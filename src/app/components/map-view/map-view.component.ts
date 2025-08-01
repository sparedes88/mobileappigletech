import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { Browser } from '@capacitor/browser';
import { AddressModel } from 'src/app/models/address.model';

@Component({
  selector: 'app-map-view',
  templateUrl: './map-view.component.html',
  styleUrls: ['./map-view.component.scss'],
})
export class MapViewComponent implements OnInit, AfterViewInit {

  @Input() locations: { lat: number, lng: number; title?: string }[] = [];
  @Input() coords!: {
    lat: number;
    lng: number;
  };
  @Input() height: number = 500;
  @Input() show_map_types: boolean = false;
  @Input() allow_street_view: boolean = true;
  @Input() drop_with_delay: boolean = false;
  @Input() delay_time: number = 200;
  @Input() disable_scroll: boolean = false;
  @Input() url!: string;
  @Output() set_address = new EventEmitter<AddressModel>();
  @ViewChild("mapContainer") gmap!: ElementRef;

  map!: google.maps.Map;
  mapOptions: google.maps.MapOptions = {
    center: new google.maps.LatLng(36, -119),
    zoom: 17,
  };
  geocoder: google.maps.Geocoder = new google.maps.Geocoder();
  bounds: google.maps.LatLngBounds = new google.maps.LatLngBounds();
  infoWindow: any;

  position: {
    lat: number | undefined;
    lng: number | undefined
  } = {
      lat: 0,
      lng: 0
    };
  was_dragged: boolean = false;

  constructor() { }

  ngOnInit() { }

  ngAfterViewInit() {
    if (!this.show_map_types) {
      this.mapOptions.mapTypeControlOptions = {
        mapTypeIds: []
      }
    }
    this.mapOptions.streetViewControl = this.allow_street_view;
    this.map = new google.maps.Map(this.gmap.nativeElement, this.mapOptions);
    this.map.addListener('center_changed', () => {
      console.log('lasknd');

      this.print();
    });
    if (this.disable_scroll) {
      this.map.set('draggable', false);
    }

    this.infoWindow = new google.maps.InfoWindow();

    this.locations.forEach((location, index) => {
      if (this.drop_with_delay) {
        setTimeout(() => {
          this.codeCoords(location);
        }, index * this.delay_time);
      } else {
        this.codeCoords(location);
      }
    });
    if (!this.coords && this.locations.length > 0) {
      this.coords = this.locations[0];
    }
  }

  codeCoords(entry: any) {
    const location = new google.maps.LatLng(entry.lat, entry.lng)
    let image: string = '';
    if (entry.image) {
      image = entry.image;
    }
    this.addMarker(location, entry, image)
  }

  addMarker(location: google.maps.LatLng, entry: any, image?: string) {
    let marker: any;

    if (image) {
      const icon = {
        url: image, // url
        scaledSize: new google.maps.Size(30, 30), // scaled size
        origin: new google.maps.Point(0, 0), // origin
        anchor: new google.maps.Point(0, 0) // anchor
      };
      marker = new google.maps.Marker({
        icon,
        map: this.map,
        position: location,
        animation: google.maps.Animation.DROP,
        title: entry.title
      });
    } else {
      marker = new google.maps.Marker({
        map: this.map,
        position: location,
        animation: google.maps.Animation.DROP,
        title: entry.title
      });
    }
    marker.addListener("click", () => {
      this.infoWindow.close();
      this.infoWindow.setContent(marker.getTitle());
      this.infoWindow.open(marker.getMap(), marker);
    });

    // Draw a circle
    if (entry.radius) {
      marker.Circle = new google.maps.Circle({
        center: marker.getPosition(),
        radius: this.getMeters(entry.radius),
        map: this.map,
        strokeColor: "#FF0000",
        strokeOpacity: 0.35,
        strokeWeight: 1,
        fillColor: "#FF0000",
        fillOpacity: 0.35,
      });
      marker.Circle.bindTo("map", marker);
    }

    // // Update bounds
    this.bounds.extend(marker.position);
    // // Fit and center bounds
    this.map.setCenter(this.bounds.getCenter());
    if (this.locations.length > 1) {
      this.map.fitBounds(this.bounds);
    }
    this.map.addListener('click', async () => {
      let url = '';
      if (this.url) {
        url = this.url;
      } else {
        const url_coord = location.toUrlValue();
        url = `https://www.google.com/maps/search/?api=1&zoom=20&query=${url_coord}`;
      }
      await Browser.open({ url })
    });
  }

  getMeters(i: number) {
    return i * 1609.344;
  }

  print() {
    console.log(this.map.getCenter());
    console.log(this.map.getCenter()?.lat());

    this.position.lat = this.map.getCenter()?.lat();
    this.position.lng = this.map.getCenter()?.lng();
    // if (!this.show_buttons) {
    this.was_dragged = true;
    // }
    this.geocodeActualPosition();
  }

  async geocodeActualPosition() {
    if (this.position.lat && this.position.lng) {
      const geocode = await this.geocoder.geocode({
        location: {
          lat: this.position.lat,
          lng: this.position.lng
        }
      });
      if (geocode.results.length > 0) {
        const address = this.formatAddress(geocode.results[0]);
        address.lat = this.position.lat;
        address.lng = this.position.lng;
        this.coords.lat = this.position.lat;
        this.coords.lng = this.position.lng;
        this.set_address.emit(address);
      }
    }
  }

  formatAddress(place: google.maps.places.PlaceResult | google.maps.GeocoderResult): AddressModel {
    let address1 = '';
    let postcode = '';
    const address: AddressModel = {};
    for (const component of place.address_components as google.maps.GeocoderAddressComponent[]) {
      const componentType = component.types[0];
      switch (componentType) {
        case 'street_number': {
          address1 = `${component.long_name} ${address1}`;
          break;
        }

        case 'route': {
          address1 += component.long_name;
          break;
        }

        case 'postal_code': {
          postcode = `${component.long_name}${postcode}`;
          break;
        }

        case 'postal_code_suffix': {
          postcode = `${postcode}-${component.long_name}`;
          break;
        }

        case 'locality':
          address.city = component.long_name;
          break;

        case 'administrative_area_level_1': {
          address.state = component.short_name;
          break;
        }

        case 'country':
          address.country = component.short_name;
          break;
      }
    }
    address.street = address1;
    address.zip_code = postcode;
    address.full_address = this.formatFullAddress(address, ['street', 'city', 'state', 'country', 'zip_code']);
    return address;
  }

  formatFullAddress(address: AddressModel, keys: string[]): string {
    let full_address = ``;
    if (address.street) {
      full_address = `${address.street}`;
    }
    if (address.city) {
      full_address = `${full_address}, ${address.city}`;
    }
    if (address.state) {
      full_address = `${full_address}, ${address.state}`;
    }
    if (address.country) {
      full_address = `${full_address}, ${address.country}`;
    }
    if (address.zip_code) {
      full_address = `${full_address}, ${address.zip_code}`;
    }
    return full_address;
  }

}
