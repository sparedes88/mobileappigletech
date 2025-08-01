import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

export interface Item {
  [key: string]: any;
}

@Component({
  selector: 'app-filter',
  templateUrl: './filter.component.html',
  styleUrls: ['./filter.component.scss'],
})

export class FilterComponent implements OnInit {

  @Input() items: Item[] = [];
  @Input() selectedItems: string[] = [];
  @Input() title = 'Select Items';
  @Input() name_key = 'name';
  @Input() value_key = 'id';
  @Input() is_multiple: boolean = true;

  @Output() selectionCancel = new EventEmitter<void>();
  @Output() selectionChange = new EventEmitter<any>();

  filteredItems: Item[] = [];
  workingSelectedValues: string[] = [];

  ngOnInit() {
    this.filteredItems = [...this.items];
    
    this.workingSelectedValues = [...this.selectedItems];
    console.log(this.filteredItems);
    console.log(this.workingSelectedValues);
  }

  trackItems(index: number, item: Item) {
    return item[this.value_key];
  }

  cancelChanges() {
    console.log('NMO');
    
    this.selectionCancel.emit();
  }

  confirmChanges() {
    console.log('HERE');
    
    if (this.is_multiple) {
      this.selectionChange.emit(this.workingSelectedValues);
    } else {
      let obj = this.workingSelectedValues.length > 0 ? this.workingSelectedValues[0] : undefined
      this.selectionChange.emit(obj);
    }
  }

  searchbarInput(ev: any) {
    this.filterList(ev.target.value);
  }

  /**
   * Update the rendered view with
   * the provided search query. If no
   * query is provided, all data
   * will be rendered.
   */
  filterList(searchQuery: string | undefined) {
    /**
     * If no search query is defined,
     * return all options.
     */
    if (searchQuery === undefined) {
      this.filteredItems = [...this.items];
    } else {
      /**
       * Otherwise, normalize the search
       * query and check to see which items
       * contain the search query as a substring.
       */
      const normalizedQuery = searchQuery.toLowerCase();
      this.filteredItems = this.items.filter((item) => {
        return item[this.name_key].toLowerCase().includes(normalizedQuery);
      });
    }
  }

  isChecked(value: string) {
    console.log(value);
    console.log(this.workingSelectedValues);
    
    return this.workingSelectedValues.find((item) => item === value);
  }

  checkboxChange(ev: any) {
    console.log(ev);
    
    const { checked, value } = ev.detail;
    if (!this.is_multiple) {
      this.workingSelectedValues = [];
    }
    if (checked) {
      this.workingSelectedValues = [...this.workingSelectedValues, value];
    } else {
      this.workingSelectedValues = this.workingSelectedValues.filter((item) => item !== value);
    }
  }

}
