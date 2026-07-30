import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ResetPasswordModel } from '../../models/reset-password.model';
import { AuthService } from '../../services/auth.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.css']
})
export class ResetPasswordComponent {

  model: ResetPasswordModel = {
    email: history.state.email || localStorage.getItem('email'),
    token: localStorage.getItem('resetToken') || '',
    newPassword: '',
    confirmPassword: ''
  };

  errorMessage = '';
  successMessage = '';
  isLoading = false;
  
  showPassword = false;
  showConfirmPassword = false;
  get hasUpperCase(): boolean {
    return /[A-Z]/.test(this.model.newPassword || '');
  }
  
  get hasNumber(): boolean {
    return /[0-9]/.test(this.model.newPassword || '');
  }
  
  get hasSpecialChar(): boolean {
    return /[^A-Za-z0-9]/.test(this.model.newPassword || '');
  }
  
  get hasMinLength(): boolean {
    return (this.model.newPassword?.length || 0) >= 8;
  }
  get canSubmit():boolean{
    return this.hasMinLength && this.hasSpecialChar && this.hasUpperCase && this.hasNumber && this.passwordStrength==5 && this.passwordsMatch;
  }
  constructor(
    private authService: AuthService,
    private router: Router,
    private toastr:ToastrService
  ) {}

  get passwordsMatch(): boolean {
    return (
      this.model.confirmPassword.length > 0 &&
      this.model.newPassword === this.model.confirmPassword
    );
  }

  get passwordStrength(): number {
    let strength = 0;

    if (this.model.newPassword.length >= 8) strength++;
    if (/[A-Z]/.test(this.model.newPassword)) strength++;
    if (/[a-z]/.test(this.model.newPassword)) strength++;
    if (/[0-9]/.test(this.model.newPassword)) strength++;
    if (/[^A-Za-z0-9]/.test(this.model.newPassword)) strength++;

    return strength;
  }

  get strengthText(): string {
    switch (this.passwordStrength) {
      case 1:
      case 2:
        return 'Weak';
      case 3:
        return 'Medium';
      case 4:
        return 'Strong';
      case 5:
        return 'Very Strong';
      default:
        return '';
    }
  }

  get strengthClass(): string {
    switch (this.passwordStrength) {
      case 1:
      case 2:
        return 'weak';
      case 3:
        return 'medium';
      case 4:
        return 'strong';
      case 5:
        return 'very-strong';
      default:
        return '';
    }
  }

  resetPassword(): void {

    this.errorMessage = '';

    if (this.model.newPassword !== this.model.confirmPassword) {
      this.errorMessage = 'Passwords do not match';
      return;
    }

    this.isLoading = true;

    const payload = {
      email: this.model.email,
      token: this.model.token,
      newPassword: this.model.newPassword
    };

    this.authService.resetPassword(payload).subscribe({
      next: () => {
        localStorage.removeItem('resetToken');
        localStorage.removeItem('email');
        this.successMessage =
          'Password reset successfully. Redirecting...';
        this.toastr.success(this.successMessage,"Reset Password");

        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 1500);
      },
      error: (err) => {
        this.errorMessage =
          err?.error || 'Something went wrong';
        this.toastr.error("Something went wrong","Reset Password")
        this.isLoading = false;
      }
    });
  }
}