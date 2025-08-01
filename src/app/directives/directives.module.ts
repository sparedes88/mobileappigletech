import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ImgSrcDirective } from './img-src.directive';
import { RemoveSkeletonDirective } from './remove-skeleton.directive';
import { AddressInputDirective } from './address-input.directive';



@NgModule({
  declarations: [
    ImgSrcDirective,
    RemoveSkeletonDirective,
    AddressInputDirective
  ],
  imports: [
    CommonModule
  ],
  exports: [
    ImgSrcDirective,
    RemoveSkeletonDirective,
    AddressInputDirective
  ]
})
export class DirectivesModule { }
