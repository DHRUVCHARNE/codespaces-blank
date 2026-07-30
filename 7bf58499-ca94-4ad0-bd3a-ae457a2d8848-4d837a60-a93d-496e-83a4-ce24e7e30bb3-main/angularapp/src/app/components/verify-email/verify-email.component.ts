import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { VerifyOtpModel } from 'src/app/models/verify-otp.model';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-verify-email',
  templateUrl: './verify-email.component.html',
  styleUrls: ['./verify-email.component.css']
})
export class VerifyEmailComponent implements OnInit, OnDestroy {
  role:string="";
  model: VerifyOtpModel = {
    email: '',
    otp: ''
  };

  loading = false;
  verified = false;

  errorMessage = '';
  successMessage = '';

  canResend = true;
  countdown = 0;

  private cooldownTimer: any;

  constructor(
    private auth: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private toastr:ToastrService
  ) {}

  ngOnInit(): void {

    this.route.queryParams.subscribe(params => {

      if (params['email']) {
        this.model.email = params['email'];
        this.role=params["role"];
      }

    });

  }

  ngOnDestroy(): void {

    if (this.cooldownTimer) {
      clearInterval(this.cooldownTimer);
    }

  }

  verify(): void {

    this.errorMessage = '';
    this.successMessage = '';

    if (!this.model.email.trim()) {
      this.errorMessage = 'Email is required';
      return;
    }

    if (!this.model.otp.trim()) {
      this.errorMessage = 'OTP is required';
      return;
    }

    if (this.model.otp.length < 6) {
      this.errorMessage = 'Please enter a valid OTP';
      return;
    }

    this.loading = true;

    this.auth.verifyEmail(this.model).subscribe({

      next: (res) => {

        this.loading = false;
        this.verified = true;

        this.successMessage =
          res.message || 'Email verified successfully';
        this.toastr.success('Redirecting to Login',"Email Verified Successfully");
        setTimeout(() => {

          this.router.navigate(['/login']);

        }, 2500);

      },

      error: (err) => {

        this.loading = false;

        this.errorMessage =
          err.error?.message ||
          'Verification failed';
        this.toastr.error("Email Verification Failed","Email Verification");
      }

    });

  }

  resendOtp(): void {

    if (!this.model.email.trim()) {

      this.errorMessage = 'Email is required';
      return;

    }

    this.errorMessage = '';

    this.auth.resendOtp(this.model.email).subscribe({

      next: (res) => {

        this.successMessage =
          res.message || 'OTP sent successfully';

        this.startCooldown();

      },

      error: (err) => {

        this.errorMessage =
          err.error?.message ||
          'Unable to resend OTP';

      }

    });

  }

  startCooldown(): void {

    if (this.cooldownTimer) {
      clearInterval(this.cooldownTimer);
    }

    this.canResend = false;
    this.countdown = 60;

    this.cooldownTimer = setInterval(() => {

      this.countdown--;

      if (this.countdown <= 0) {

        clearInterval(this.cooldownTimer);

        this.canResend = true;
        this.countdown = 0;

      }

    }, 1000);

  }

}