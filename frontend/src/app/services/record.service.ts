import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { BgvRecord } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class RecordService {
  private readonly base = `${environment.apiBaseUrl}/records`;

  constructor(private http: HttpClient) {}

  /**
   * Fetches records for the logged-in user.
   * `delayMs` is passed as a query parameter to the backend so we can
   * showcase async/loading behaviour on dashboard load. This satisfies the
   * "delay in API using parameter" requirement of the spec.
   */
  list(delayMs = 0): Observable<BgvRecord[]> {
    let params = new HttpParams();
    if (delayMs > 0) params = params.set('delay', String(delayMs));
    return this.http.get<BgvRecord[]>(this.base, { params });
  }
}
