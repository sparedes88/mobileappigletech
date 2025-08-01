import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MomentDatePipe } from './moment-date.pipe';
import { SafePipe } from './safe.pipe';
import { ReplacePipe } from './replace.pipe';



@NgModule({
    declarations: [
        MomentDatePipe,
        SafePipe,
        ReplacePipe
    ],
    imports: [
        CommonModule
    ],
    exports: [
        MomentDatePipe,
        SafePipe,
        ReplacePipe
    ]
})
export class PipesModule { }
