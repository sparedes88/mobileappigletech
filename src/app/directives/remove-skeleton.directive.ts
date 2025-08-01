import { Directive, ElementRef, HostListener } from '@angular/core';

@Directive({
  selector: '[appRemoveSkeleton]'
})
export class RemoveSkeletonDirective {

  constructor(private elementRef: ElementRef) { }

  @HostListener('ionImgDidLoad') onIonImgLoad() {
    const imgElement: HTMLElement = this.elementRef.nativeElement;
    // Remove skeleton effect by updating CSS class or styles
    imgElement.classList.remove('skeleton-image'); // Example using CSS class
    // Alternatively, you can remove specific styles directly
    // imgElement.style.backgroundImage = 'none';
  }


}
