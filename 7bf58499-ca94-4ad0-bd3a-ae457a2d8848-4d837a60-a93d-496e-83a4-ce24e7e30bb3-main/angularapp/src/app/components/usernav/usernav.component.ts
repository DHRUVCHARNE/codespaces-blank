import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { JwtService } from 'src/app/services/jwt.service'; 
@Component({
  selector: 'app-usernav',
  templateUrl: './usernav.component.html',
  styleUrls: ['./usernav.component.css']
})
export class UsernavComponent implements OnInit {
 
  isLoggedIn: boolean = false;
 
  constructor(private authService: AuthService,private jwtService:JwtService) { }
 
  ngOnInit(): void {
    this.isLoggedIn = this.jwtService.isLoggedIn();
  }
 
  logout(): void {
    this.authService.logout();
    this.isLoggedIn = false;
  }
}