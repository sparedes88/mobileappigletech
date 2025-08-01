import { Directive, ElementRef, Input, OnDestroy, OnInit, AfterContentInit, Output, EventEmitter } from '@angular/core';
import { UtilityService } from '../services/utility.service';

declare var google: any;

@Directive({
  selector: '[appAddressInput]'
})
export class AddressInputDirective implements OnInit, AfterContentInit, OnDestroy {

  listener: any;
  native_element: any;

  @Input() text: string = '';

  @Output() place_changed: EventEmitter<google.maps.places.PlaceResult> = new EventEmitter();

  constructor(
    private el: ElementRef,
    private utility_service: UtilityService
  ) { }

  ngOnInit() {
  }

  ngAfterContentInit(): void {
    this.getElement();
  }
  async getElement() {
    this.native_element = await this.getInput();
    const autocomplete: google.maps.places.Autocomplete = new google.maps.places.Autocomplete(this.native_element, {
      types: ['address']
    });
    this.listener = google.maps.event.addListener(autocomplete, "place_changed", () => {
      const place = autocomplete.getPlace();
      const address = this.utility_service.getAddress(place);
      this.place_changed.emit(address);
    });
  }

  getInput() {
    var inputElement = this.el.nativeElement.getElementsByTagName('input')[0];

    // Check if the input element exists
    if (inputElement) {
      // Return the value of the input element
      return inputElement;
    } else {
      // If the input element does not exist, wait for 1 second and try again recursively
      return new Promise(resolve => {
        setTimeout(() => {
          resolve(this.getInput());
        }, 100); // Wait for 1 second (1000 milliseconds)
      });
    }
  }

  ngOnDestroy(): void {
    setTimeout(() => {
      google.maps.event.removeListener(this.listener);
    }, 100);
  }

}
