import { Component } from '@angular/core';
import { ChangeEmailModel } from '../../models/change-email.model';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-change-email',
  templateUrl: './change-email.component.html'
})
export class ChangeEmailComponent {

  model: ChangeEmailModel = {
    oldEmail: '',
    newEmail: ''
  };

  successMessage = '';
  errorMessage = '';

  constructor(private authService: AuthService) {}

  changeEmail(): void {

    this.successMessage = '';
    this.errorMessage = '';

    this.authService.changeEmail(this.model).subscribe({
      next: (res) => {
        this.successMessage = res.message;
      },
      error: (err) => {
        this.errorMessage = err.error;
      }
    });
  }
}