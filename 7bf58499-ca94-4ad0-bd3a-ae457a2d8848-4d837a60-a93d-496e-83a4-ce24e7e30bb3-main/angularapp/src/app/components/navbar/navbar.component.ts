import {
  Component,
  HostListener,
  ElementRef,
  OnInit
} from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { User } from 'src/app/models/user.model';
import { AuthStateService } from 'src/app/services/auth-state.service';

import { AuthService } from 'src/app/services/auth.service';
import { JwtService } from 'src/app/services/jwt.service';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {
  ngOnInit(): void {
      this.authState.user$.subscribe(d=>this.user=d);
      
  }
  hasProfileImage(): boolean {
    return !!this.user?.imageUrl?.trim();
  }
  isArtSupplyMenuOpen = false;
  isFeedbackMenuOpen = false;
  isProfileMenuOpen = false;
  user:User={} as User;

  isNavbarHidden = false;
  previousScrollPosition = 0;

  constructor(
    public jwtService: JwtService,
    private authService: AuthService,
    private elementRef: ElementRef,
    private router: Router,
    private authState:AuthStateService,
    private toastr:ToastrService
  ) { }

  @HostListener('window:scroll')
  onWindowScroll(): void {

    const currentScroll =
      window.pageYOffset ||
      document.documentElement.scrollTop;

    if (currentScroll <= 50) {
      this.isNavbarHidden = false;
    } else {
      this.isNavbarHidden =
        currentScroll > this.previousScrollPosition;
    }

    this.previousScrollPosition = currentScroll;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {

    const clickedInside =
      this.elementRef.nativeElement.contains(
        event.target
      );

    if (!clickedInside) {

      this.isProfileMenuOpen = false;

      this.isArtSupplyMenuOpen = false;

      this.isFeedbackMenuOpen = false;
    }
  }

  toggleProfileMenu(event: MouseEvent): void {

    event.stopPropagation();

    this.isProfileMenuOpen =
      !this.isProfileMenuOpen;
  }

  navigateToEditProfile(): void {

    this.isProfileMenuOpen = false;
  
    this.router.navigate([
      '/edit-profile'
    ]);
  
  }

  logout(): void {

    this.isProfileMenuOpen = false;
    this.authService.logout();
    this.toastr.success("Logging out","Logout");

  }

  getUserInitials(): string {

    const username =
      this.jwtService.getUsername();

    if (!username) {
      return 'U';
    }

    return username
      .trim()
      .charAt(0)
      .toUpperCase();
  }

  getAvatarColor(): string {

    const username =
      this.jwtService.getUsername() || 'User';

    const colors = [
      '#4F46E5',
      '#2563EB',
      '#9333EA',
      '#DB2777',
      '#EA580C',
      '#059669',
      '#DC2626',
      '#0891B2'
    ];

    return colors[
      username.charCodeAt(0)
      % colors.length
    ];
  }

}