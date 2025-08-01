import { AbstractControl, FormArray, FormControl, FormGroup, ValidationErrors, ValidatorFn } from "@angular/forms";

export function meetingUrlValidator(): ValidatorFn {
  return (control: AbstractControl): { [key: string]: any } | null => {
    const urlPattern = /^(https?:\/\/)?([\w\d-]+\.)*[\w\d-]+(\.[a-z]{2,})(:\d{1,5})?(\/\S*)?$/i;
    const isValid = urlPattern.test(control.value);
    return isValid ? null : { 'invalidUrl': { value: control.value } };
  };
}

export function atLeastOneSelectedValidator(): ValidatorFn {
  return (control: AbstractControl) => {
    const form_array = control as FormArray;
    const selected_count = form_array.controls.filter(control => control.value).length;
    return selected_count > 0 ? null : { atLeastOneSelected: true };
  };
}

export function sameValueValidator(controlName1: string, controlName2: string): ValidatorFn {
  return (control: FormGroup | AbstractControl): ValidationErrors | null => {
    const control1Value = control.get(controlName1)?.value;
    const control2Value = control.get(controlName2)?.value;

    if (control1Value !== control2Value) {
      return { sameValue: true };
    }

    return null;
  };
}

export function areEqual(): ValidatorFn {
  return (control_: FormGroup | AbstractControl): ValidationErrors | null => {
    let val;
    let valid = true;
    const formGroup: FormGroup = control_ as FormGroup;
    for (const key in formGroup.controls) {
      if (formGroup.controls.hasOwnProperty(key)) {
        const control: FormControl = formGroup.controls[key] as FormControl;

        if (val === undefined) {
          val = control.value;
        } else {
          if (val !== control.value) {
            valid = false;
            break;
          }
        }
      }
    }

    if (!valid) {
      return {
        areEqual: true
      };
    }
    return null;
  }

}

export class PasswordValidator {

  // Inspired on: http://plnkr.co/edit/Zcbg2T3tOxYmhxs7vaAm?p=preview
  static areEqual(formGroup: FormGroup) {
    let val;
    let valid = true;

    for (const key in formGroup.controls) {
      if (formGroup.controls.hasOwnProperty(key)) {
        const control: FormControl = formGroup.controls[key] as FormControl;

        if (val === undefined) {
          val = control.value;
        } else {
          if (val !== control.value) {
            valid = false;
            break;
          }
        }
      }
    }

    if (valid) {
      return null;
    }

    return {
      areEqual: true
    };
  }
}