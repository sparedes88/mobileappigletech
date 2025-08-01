import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-crud-options',
  templateUrl: './crud-options.component.html',
  styleUrls: ['./crud-options.component.scss'],
})
export class CrudOptionsComponent implements OnInit {

  buttons: {
    text: string,
    class: string,
    label_class?: string,
    color: string,
    icon_name: string,
    icon_src: string,
    icon_class?: string,
    handler: () => void
  }[] = [];
  header!: string;

  constructor() { }

  ngOnInit() { }

}
