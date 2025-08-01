import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-masonry-item',
  templateUrl: './masonry-item.component.html',
  styleUrls: ['./masonry-item.component.scss'],
})
export class MasonryItemComponent implements OnInit {

  @Input() item!: any;
  @Input() display_v2!: boolean;
  @Input() index!: number;

  constructor() { }

  ngOnInit() { }

}
