import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { VerifyOtpModel } from '../../models/verify-otp.model';
import { AuthService } from '../../services/auth.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-verify-reset-otp',
  templateUrl: './verify-reset-otp.component.html',
  styleUrls: ['./verify-reset-otp.component.css']
})
export class VerifyResetOtpComponent {

  model: VerifyOtpModel = {
    email: history.state.email || '',
    otp: ''
  };

  isLoading = false;
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastr:ToastrService
  ) {}

  verifyOtp(): void {

    if (!this.model.otp || this.model.otp.length !== 6) {
      this.errorMessage = 'Please enter a valid 6 digit OTP.';
      return;
    }

    this.errorMessage = '';
    this.isLoading = true;

    this.authService.verifyResetOtp(this.model).subscribe({
      next: (res) => {

        localStorage.setItem('resetToken', res.token);
        localStorage.setItem('email',this.model.email)
        this.toastr.success("Redirecting to reset password","OTP Verification Successful")
        this.router.navigate(['/reset-password'], {
          state: {
            email: this.model.email
          }
        });
      },
      error: (err) => {

        this.errorMessage =
          err?.error || 'OTP verification failed. Please try again.';
          this.toastr.warning("Please Try Again","OTP Verification Failure")

        this.isLoading = false;
      }
    });
  }

  allowNumbersOnly(event: KeyboardEvent): void {

    const charCode = event.which || event.keyCode;

    if (
      charCode > 31 &&
      (charCode < 48 || charCode > 57)
    ) {
      event.preventDefault();
    }
  }
}