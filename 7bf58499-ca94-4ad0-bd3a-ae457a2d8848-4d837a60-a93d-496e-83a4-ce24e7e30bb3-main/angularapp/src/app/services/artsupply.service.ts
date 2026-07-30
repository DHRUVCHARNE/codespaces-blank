import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../environment';
 
@Injectable({
  providedIn: 'root'
})
export class ArtSupplyService {

  private apiUrl = `${environment.apiUrl}/api/artsupply`;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) { }

  private getHeaders() {
    const token = this.authService.getToken();

    return {
      headers: new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
    };
  }

  getArtSupplies(): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.apiUrl}`,
      this.getHeaders()
    );
  }

  getArtSupplyById(id: number): Observable<any> {
    return this.http.get<any>(
      `${this.apiUrl}/${id}`,
      this.getHeaders()
    );
  }

  addArtSupply(artSupply: any): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}`,
      artSupply,
      this.getHeaders()
    );
  }

  updateArtSupply(id: number, artSupply: any): Observable<any> {
    return this.http.put<any>(
      `${this.apiUrl}/${id}`,
      artSupply,
      this.getHeaders()
    );
  }

  deleteArtSupply(id: number): Observable<any> {
    return this.http.delete<any>(
      `${this.apiUrl}/${id}`,
      this.getHeaders()
    );
  }
 
  updateAllStock(amount: number): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/updateallstock?amountToAdd=${amount}`,
      {},
      this.getHeaders()
    );
  }
}