import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  constructor(
    private http_client: HttpClient
  ) { }

  get(endpoint: string, params?: any, reqOpts?: any) {
    if (!reqOpts) {
      reqOpts = {
        params: new HttpParams()
      };
    }

    if (params) {
      reqOpts.params = new HttpParams();
      for (const k in params) {
        reqOpts.params = reqOpts.params.set(k, params[k]);
      }
      return this.http_client.get(`${environment.api_url}/${endpoint}`, reqOpts);
    } else {
      return this.http_client.get(`${environment.api_url}/${endpoint}`, reqOpts)
    }
  }

  post(endpoint: string, body: any, reqOpts?: any) {
    return this.http_client.post(`${environment.api_url}/${endpoint}`, body, reqOpts);
  }

  patch(endpoint: string, body: any, reqOpts?: any) {
    return this.http_client.patch(`${environment.api_url}/${endpoint}`, body, reqOpts);
  }

  delete(endpoint: string, params?: any, reqOpts?: any) {
    if (!reqOpts) {
      reqOpts = {
        params: new HttpParams()
      };
    }

    if (params) {
      reqOpts.params = new HttpParams();
      for (const k in params) {
        reqOpts.params = reqOpts.params.set(k, params[k]);
      }
      return this.http_client.delete(`${environment.api_url}/${endpoint}`, reqOpts);
    } else {
      return this.http_client.delete(`${environment.api_url}/${endpoint}`, reqOpts);
    }
  }
}
