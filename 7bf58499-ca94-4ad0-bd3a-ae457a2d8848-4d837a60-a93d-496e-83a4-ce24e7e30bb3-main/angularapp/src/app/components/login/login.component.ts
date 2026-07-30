import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { LoginModel } from 'src/app/models/login.model';
import { AuthStateService } from 'src/app/services/auth-state.service';
import { AuthService } from 'src/app/services/auth.service';
import { GlobalErrorService } from 'src/app/services/global-error.service';
import { JwtService } from 'src/app/services/jwt.service';
@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  model: LoginModel = {} as LoginModel;
  errorMessage = "";
  isLoading = false;

  constructor(
    private auth: AuthService,
    private jwt: JwtService,
    private router: Router,
    private errorService: GlobalErrorService,
    private userService: AuthStateService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    if (this.jwt.isLoggedIn()) {
      this.toastr.info("You are already logged in", "Info")
      if (this.jwt.isAdmin()) {
        this.router.navigate(['/manage-art-supplies']);
        return;
      }
      this.router.navigate(['/art-supplies']);
    }


    ///
    const doodles =
      document.querySelectorAll(
        '.floating-doodle'
      );

    doodles.forEach((doodle: any) => {

      let x =
        Math.random() *
        (window.innerWidth - 100);

      let y =
        Math.random() *
        (window.innerHeight - 100);

      let dx =
        (Math.random() * 2 + 1) *
        (Math.random() > 0.5 ? 1 : -1);

      let dy =
        (Math.random() * 2 + 1) *
        (Math.random() > 0.5 ? 1 : -1);

      doodle.style.left = `${x}px`;
      doodle.style.top = `${y}px`;

      function animate() {

        x += dx;
        y += dy;

        if (
          x <= 0 ||
          x >= window.innerWidth - 80
        ) {
          dx *= -1;
        }

        if (
          y <= 0 ||
          y >= window.innerHeight - 80
        ) {
          dy *= -1;
        }

        doodle.style.left = `${x}px`;
        doodle.style.top = `${y}px`;

        requestAnimationFrame(
          animate
        );
      }

      animate();
    });
  }

  login(): void {
    this.errorMessage = "";
    this.isLoading = true;
    this.auth.login(this.model).subscribe(
      {
        next: () => {
          this.isLoading = true;
          this.auth.getUser().subscribe({
            next: (user) => {
              this.userService.setUser(user);
              this.toastr.success("Login Successful!","Login");
              if (this.jwt.isAdmin()) {
                this.router.navigate(['/manage-art-supplies']);
                return;
              }
              else this.router.navigate(['/art-supplies']);
            }
          })
        },
        error: (err: HttpErrorResponse) => {
          this.isLoading = false;
          // console.log(err);
          // console.log(err.message)
          this.toastr.warning("Login Failure!","Login");
          //console.log(err.status)
          this.errorMessage = this.errorService.getErrorMessage(err);
        }
      }
    )
  }




}