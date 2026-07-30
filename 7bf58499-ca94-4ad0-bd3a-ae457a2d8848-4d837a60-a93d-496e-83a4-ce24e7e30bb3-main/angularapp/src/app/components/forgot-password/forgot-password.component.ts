import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ForgotPasswordModel } from '../../models/forgot-password.model';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css']
})
export class ForgotPasswordComponent {

  model: ForgotPasswordModel = {
    email: ''
  };

  loading = false;
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  sendOtp(): void {

    if (!this.model.email || !this.validateEmail(this.model.email)) {
      this.errorMessage = 'Please enter a valid email address';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.authService.forgotPassword(this.model).subscribe({
      next: () => {
        this.router.navigate(['/verify-reset-otp'], {
          state: {
            email: this.model.email
          }
        });
      },

      error: (err) => {
        this.errorMessage =
          err?.error || 'Something went wrong. Please try again.';
        this.loading = false;
      },

      complete: () => {
        this.loading = false;
      }
    });
  }

  private validateEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
}