import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { LoginResponse } from '../models/loginresponse.model';
import { JwtPayload } from '../models/jwtpayload.model';
import { Router } from '@angular/router';
import { JwtService } from './jwt.service';
import { RegisterModel } from '../models/register.model';
import { LoginModel } from '../models/login.model';
import { environment } from '../environment';
import { User } from '../models/user.model';
import { AuthStateService } from './auth-state.service';
import { VerifyOtpModel } from '../models/verify-otp.model';
import { ForgotPasswordModel } from '../models/forgot-password.model';
import { ResetPasswordModel } from '../models/reset-password.model';
import { ChangeEmailModel } from '../models/change-email.model';
//Auth

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly apiUrl = `${environment.apiUrl}/api/auth`;
  private readonly TOKEN_KEY = "access_token";
  constructor(private http: HttpClient, private router: Router, private authState: AuthStateService) { }

  register(user: RegisterModel,): Observable<any> {
    return this.http.post(`${this.apiUrl}/Register`, user);
  }

  login(credentials: LoginModel): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(
      `${this.apiUrl}/login`,
      credentials
    ).pipe(
      tap(res => {
        this.setToken(res.token)

      })
    );
  }
  verifyEmail(model: VerifyOtpModel): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/verify-email`,
      model
    );
  }

  resendOtp(email: string): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/resend-otp`,
      { email }
    );
  }
   forgotPassword(model: ForgotPasswordModel): Observable<any> {
    return this.http.post(`${this.apiUrl}/forgot-password`, model);
  }
  verifyResetOtp(model: VerifyOtpModel): Observable<any> {
    return this.http.post(`${this.apiUrl}/verify-reset-otp`, model);
  }
  resetPassword(model: ResetPasswordModel): Observable<any> {
    return this.http.post(`${this.apiUrl}/reset-password`, model);
  }
  changeEmail(model: ChangeEmailModel): Observable<any> {
    return this.http.put(`${this.apiUrl}/change-email`, model);
  }

  getUser(): Observable<User> {
    return this.http.get<User>(this.apiUrl);
  }
  getUserJwt(): User {
    return this.authState.user;
  }
  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    this.router.navigate(['/login']);
  }
  setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  setRole(role: string): void {
    localStorage.setItem('role', role);
  }

  getRole(): string | null {
    return localStorage.getItem('role');
  }

  setUserId(userId: string): void {
    localStorage.setItem('userId', userId);
  }

  getUserId(): string | null {
    return localStorage.getItem('userId');
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  isAdmin(): boolean {
    return this.getRole() === 'Admin';
  }

  isUser(): boolean {
    return this.getRole() === 'User';
  }

}