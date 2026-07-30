import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { RegisterModel } from 'src/app/models/register.model';
import { AuthService } from 'src/app/services/auth.service';
import { GlobalErrorService } from 'src/app/services/global-error.service';
import { JwtService } from 'src/app/services/jwt.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit {
  rawMobileNumber:number=0;

  user: RegisterModel = {
    username: '',
    email: '',
    mobilenumber: '',
    password: '',
    userRole: 'User'
  };

  confirmPassword = '';

  errorMessage = '';
  successMessage = '';
  isLoading = false;

  constructor(
    private auth: AuthService,
    private router: Router,
    private errorService: GlobalErrorService,
    private jwt:JwtService,
    private toastr:ToastrService
  ) {}
  ngOnInit(): void {
    if (this.jwt.isLoggedIn()) {
      this.toastr.info("You are already logged in","Info")
      if (this.jwt.isAdmin()) {
        this.router.navigate(['/manage-art-supplies']);
        return;
      }
      this.router.navigate(['/art-supplies']);
    }
    //
  //   const doodles =
  //   document.querySelectorAll('.floating-doodle');

  // doodles.forEach((doodle: any) => {

  //   let x =
  //     Math.random() *
  //     (window.innerWidth - 100);

  //   let y =
  //     Math.random() *
  //     (window.innerHeight - 100);

  //   let dx =
  //     (Math.random() * 2 + 1) *
  //     (Math.random() > 0.5 ? 1 : -1);

  //   let dy =
  //     (Math.random() * 2 + 1) *
  //     (Math.random() > 0.5 ? 1 : -1);

  //   doodle.style.left = `${x}px`;
  //   doodle.style.top = `${y}px`;

  //   function animate() {

  //     x += dx;
  //     y += dy;

  //     if (
  //       x <= 0 ||
  //       x >= window.innerWidth - 80
  //     ) {
  //       dx *= -1;
  //     }

  //     if (
  //       y <= 0 ||
  //       y >= window.innerHeight - 80
  //     ) {
  //       dy *= -1;
  //     }

  //     doodle.style.left = `${x}px`;
  //     doodle.style.top = `${y}px`;

  //     requestAnimationFrame(animate);
  //   }
  //   animate();
  // });

  

  }

  register(): void {

    this.errorMessage = '';
    this.successMessage = '';

    if (this.user.password !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match.';
      return;
    }

    this.isLoading = true;
    this.user.mobilenumber=this.rawMobileNumber.toString();
    this.auth.register(this.user).subscribe({
      next: () => {
        this.isLoading = false;
        this.successMessage = 'Registration Successful';
        this.toastr.success("Redirecting for Email Verification","Registration Succcessful");
        setTimeout(() => {
          this.router.navigate(['/verify-email'], {
            queryParams: {
              email: this.user.email,
              role:this.user.userRole
            }
          });
        }, 1000);
      },

      error: (err: HttpErrorResponse) => {
        this.isLoading = false;
        console.log(err);
        console.log(err.status)
        console.log(err.error)
        this.errorMessage =
          this.errorService.getErrorMessage(err);
        this.toastr.error("Regsistration Failure","Registration");
      }
    });
  }
}