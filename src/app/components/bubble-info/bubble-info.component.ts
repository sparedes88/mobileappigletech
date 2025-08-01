import { Component, Input, OnInit } from '@angular/core';
export interface PropertyItem {
  show: boolean;
  text: string;
  style: { [key: string]: any; };
  color: string | null;
}


@Component({
  selector: 'app-bubble-info',
  templateUrl: './bubble-info.component.html',
  styleUrls: ['./bubble-info.component.scss'],
})
export class BubbleInfoComponent implements OnInit {

  @Input() value!: string;
  @Input() style!: { [key: string]: any; };
  @Input() label!: string;
  @Input() subtext!: PropertyItem;
  @Input() help!: PropertyItem;
  @Input() require!: PropertyItem;


  constructor() { }

  ngOnInit() { }

}
