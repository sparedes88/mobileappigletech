import { Component, Input, OnInit, ViewChild, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ActionSheetController } from '@ionic/angular';
import { QuillEditorComponent } from 'ngx-quill';

@Component({
  selector: 'app-text-editor',
  templateUrl: './text-editor.component.html',
  styleUrls: ['./text-editor.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TextEditorComponent),
      multi: true
    }
  ]
})
export class TextEditorComponent implements ControlValueAccessor {

  @ViewChild('quill') quill!: QuillEditorComponent;
  @Input() is_button: boolean = false;
  @Input() hide_icon: boolean = false;
  @Input() invalid: boolean | undefined = false;
  @Input() id: string = 'custom_modal';
  @Input() parent_query_id: string = 'app-event-main-form';
  isModalOpen: boolean = false;

  value: any = '';
  sanitized_value: any = '';
  onChange: any = (value: string) => { };
  onTouch: any = () => { };

  private canDismissOverride = true;
  presentingElement: any = undefined;

  constructor(
    private sanitizer: DomSanitizer,
    private action_sheet_ctrl: ActionSheetController,
  ) { }

  get determine_height() {
    if (this.quill) {
      if (this.quill.quillEditor) {
        if (this.quill.quillEditor.container.previousSibling) {
          if (this.quill.quillEditor) {
            const toolbar_height = this.quill.quillEditor.container.previousElementSibling?.clientHeight;
            return `calc(100% - ${toolbar_height}px)`
          }
        }
      }
    }
    return '100%';
  }


  ngOnInit() {
    this.presentingElement = document.querySelector(this.parent_query_id);
  }

  setOpen(isOpen: boolean) {
    this.isModalOpen = isOpen;
  }

  onWillPresent() {
    // Resets the override when the modal is presented
    this.canDismissOverride = true;
  }

  onDismissChange(canDismiss: boolean) {
    // Allows the modal to be dismissed based on the state of the checkbox
    this.canDismissOverride = canDismiss;
  }

  canDismiss = async () => {
    if (this.canDismissOverride) {
      // Checks for the override flag to return early if we can dismiss the overlay immediately
      return true;
    }

    const actionSheet = await this.action_sheet_ctrl.create({
      header: 'Are you sure?',
      buttons: [
        {
          text: 'Yes',
          role: 'confirm',
        },
        {
          text: 'No',
          role: 'cancel',
        },
      ],
    });

    actionSheet.present();

    const { role } = await actionSheet.onWillDismiss();

    return role === 'confirm';
  };

  writeValue(value?: any): void {
    if (value) {
      this.value = value;
      const sanitizedContent = this.sanitizer.sanitize(1, this.sanitizer.bypassSecurityTrustHtml(value));
      const div = document.createElement('div');
      div.innerHTML = sanitizedContent || '';
      this.sanitized_value = div.textContent || div.innerText || '';
      this.onChange(value);
      this.onTouch(value);
    }
  }

  registerEvents(quill: QuillEditorComponent) {
    quill.quillEditor.on('text-change', (delta: any, old_content: any, source: any) => {
      this.sanitized_value = quill.quillEditor.root.innerText;
      this.onChange(this.value);
    });
    if (this.value) {
      quill.quillEditor.root.innerHTML = this.value;
      this.sanitized_value = quill.quillEditor.root.innerText;
    }
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouch = fn;
  }

}
