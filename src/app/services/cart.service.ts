import { Injectable } from '@angular/core';
import { Item } from '../components/filter/filter.component';
import { ApiService } from './api.service';
import { firstValueFrom } from 'rxjs';
export interface CurrentShoppingCart {
  total: number;
  tickets: LocalityItem[]
  sub_total: number;
  tickets_count: number;
  fees: number;
  cover_fees: boolean
}

export interface LocalityItem {
  id: number;
  cost: number;
  quantity: number;
  name: string;
  description: string;
  available_spaces?: Item[];
}

@Injectable({
  providedIn: 'root'
})
export class CartService {

  current_ticket: CurrentShoppingCart = {
    total: 0,
    sub_total: 0,
    tickets: [],
    tickets_count: 0,
    fees: 0,
    cover_fees: true
  };

  constructor(
    public api: ApiService
  ) { }

  get ticket_total_cost(): number {
    let subtotal = this.ticket_subtotal_cost;
    if (subtotal > 0) {
      if (this.current_ticket.cover_fees) {
        const fees = ((subtotal + 0.3) / 0.971) - subtotal
        this.current_ticket.fees = parseFloat(fees.toFixed(2));
      } else {
        this.current_ticket.fees = 0
      }
    } else {
      this.current_ticket.cover_fees = false;
      this.current_ticket.fees = 0;
    }
    return subtotal + this.current_ticket.fees;
  }

  get ticket_subtotal_cost(): number {
    let subtotal = 0;
    this.current_ticket.tickets.map((ticket) => {
      subtotal += ticket.cost * ticket.quantity;
    });
    return subtotal;
  }
  get ticket_count(): number {
    let count = 0;
    this.current_ticket.tickets.map((ticket) => {
      count += ticket.quantity;
    });
    return count;
  }

  get has_items(): boolean {
    return this.current_ticket.tickets.length > 0;
  }

  cleanCart() {
    this.current_ticket = {
      total: 0,
      sub_total: 0,
      tickets: [],
      tickets_count: 0,
      fees: 0,
      cover_fees: true
    };
  }

  addItem(item: LocalityItem) {
    const already_exists = this.findItem(item);
    if (already_exists) {
      already_exists.quantity++;
    } else {
      item.quantity = 1;
      let prev_cost = this.ticket_subtotal_cost;
      this.current_ticket.tickets.push(item);
      if (prev_cost === 0 && this.ticket_subtotal_cost > 0) {
        this.current_ticket.cover_fees = true;
      }
    }
    this.recalculateTotal();
  }

  findItem(item: LocalityItem) {
    const locality = this.current_ticket.tickets.find(t => t.id === item.id);
    return locality;
  }

  removeItem(item: LocalityItem, remove_full?: boolean) {
    if (remove_full) {
      this.current_ticket.tickets = this.current_ticket.tickets.filter(t => t.id !== item.id);
    } else {
      const already_exists = this.findItem(item);
      if (already_exists) {
        already_exists.quantity--;
        if (already_exists.quantity === 0) {
          this.current_ticket.tickets = this.current_ticket.tickets.filter(t => t.id !== item.id);
        }
      }
    }
    this.recalculateTotal();
  }

  recalculateTotal() {
    this.current_ticket.sub_total = this.ticket_subtotal_cost;
    this.current_ticket.total = this.ticket_total_cost;
    this.current_ticket.tickets_count = this.ticket_count;
  }


  async testDomain() {
    return await firstValueFrom(this.api.post(`chat/log/dashboard/test_register_domain`, {}));
  }

  async initPayment(payload: any) {
    return await firstValueFrom(this.api.post(`events_v2/${payload.idGroupEvent}/init_payment`, payload));
  }

  async retrievePayment(payload: { idOrganization: number; session_id: string; idGroupEvent: number; }) {
    return await firstValueFrom(this.api.post(`events_v2/${payload.idGroupEvent}/retrieve_payment`, payload));
  }
  async checkout(payload: any) {
    return await firstValueFrom(this.api.post(`events_v2/${payload.idGroupEvent}/finish_checkout`, payload));
  }
  async getCustomer(payload: any) {
    return await firstValueFrom(this.api.post(`donations_v2/customer/`, payload));
  }

  async linkPaymentToCustomer(payload: any) {
    return await firstValueFrom(this.api.post(`events_v2/${payload.idGroupEvent}/link_payment`, payload));
  }

}
