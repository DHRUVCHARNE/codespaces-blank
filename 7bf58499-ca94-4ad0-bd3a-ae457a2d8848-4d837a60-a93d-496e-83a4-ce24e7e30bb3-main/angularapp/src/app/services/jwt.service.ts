import { Injectable } from '@angular/core';
import { AuthService } from './auth.service';
import { JwtPayload } from '../models/jwtpayload.model';
import { jwtDecode } from 'jwt-decode';

@Injectable({
  providedIn: 'root'
})
export class JwtService {

  constructor(private auth:AuthService) { }
  private getPayload():JwtPayload | null{
    const token = this.auth.getToken();
    
    if(!token) return null;
    try{
      return jwtDecode<JwtPayload>(token);
    } catch{
      return null
    }
  }
  getUserId():string | null {
    const payload = this.getPayload();
    return payload?.["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"] ?? null
  }
  getEmail():string | null {
    const payload = this.getPayload();
    return payload?.["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"] ?? null  
  }
  getRole():string | null {
    const payload = this.getPayload();
    return payload?.["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] ?? null
  }
  getUsername():string | null {
    const payload = this.getPayload();
    return payload?.["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"] ?? null
  }
  isAdmin():boolean{
    return this.getRole() === "Admin";
  }
  isUser():boolean{
    return this.getRole() === "User";
  }
  isTokenExpired():boolean{
    const payload = this.getPayload();
    if(!payload) return true;
    return payload.exp * 1000 < Date.now();
  }
  isLoggedIn():boolean{
    return ! this.isTokenExpired();
  }
  
}
