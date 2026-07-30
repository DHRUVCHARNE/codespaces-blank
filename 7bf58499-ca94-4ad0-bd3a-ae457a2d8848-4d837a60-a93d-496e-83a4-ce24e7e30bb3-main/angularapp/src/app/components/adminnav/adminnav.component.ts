import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-adminnav',
  templateUrl: './adminnav.component.html',
  styleUrls: ['./adminnav.component.css']
})
export class AdminnavComponent {

  role = localStorage.getItem('role');
  username = localStorage.getItem('username');

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  logout() {

    const confirmLogout =
      confirm('Are you sure you want to logout?');

    if (confirmLogout) {

      this.authService.logout();

      this.router.navigate(['/login']);
    }
  }
}