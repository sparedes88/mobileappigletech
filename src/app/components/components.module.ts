import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CustomImageComponent } from './custom-image/custom-image.component';
import { DirectivesModule } from '../directives/directives.module';
import { IonicModule } from '@ionic/angular';
import { AngularCropperjsModule } from 'angular-cropperjs';
import { CropperImageComponent } from './cropper/cropper-image.component';
import { ImagePlaceholderComponent } from './image-placeholder/image-placeholder.component';
import { QuillModule } from 'ngx-quill';
import { TextEditorComponent } from './text-editor/text-editor.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MapViewComponent } from './map-view/map-view.component';
import { DropzoneCdkModule } from '@ngx-dropzone/cdk';
import { ImageDropzoneComponent } from './image-dropzone/image-dropzone.component';
import { FilterComponent } from './filter/filter.component';
import { CustomSelectCountryComponent } from './custom-select-country/custom-select-country';
import { CrudOptionsComponent } from './crud-options/crud-options.component';
import { BubbleInfoComponent } from './bubble-info/bubble-info.component';
import { ChurchSearchComponent } from './church-search/church-search.component';

@NgModule({
  declarations: [
    CustomImageComponent,
    CropperImageComponent,
    ImagePlaceholderComponent,
    TextEditorComponent,
    MapViewComponent,
    ImageDropzoneComponent,
    FilterComponent,
    CrudOptionsComponent,
    BubbleInfoComponent,
    ChurchSearchComponent
  ],
  imports: [
    CommonModule,
    IonicModule,
    FormsModule,
    ReactiveFormsModule,
    DirectivesModule,
    AngularCropperjsModule,
    QuillModule.forRoot(),
    DropzoneCdkModule,
    CustomSelectCountryComponent,
  ],
  exports: [
    CustomImageComponent,
    CropperImageComponent,
    ImagePlaceholderComponent,
    TextEditorComponent,
    MapViewComponent,
    ImageDropzoneComponent,
    FilterComponent,
    CrudOptionsComponent,
    BubbleInfoComponent,
    ChurchSearchComponent
  ]
})
export class ComponentsModule { }
