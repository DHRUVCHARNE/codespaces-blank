import { Component, OnInit } from '@angular/core';
import { AuthService } from './services/auth.service';
import { AuthStateService } from './services/auth-state.service';
import { JwtService } from './services/jwt.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit{
  constructor(
    private auth:AuthService,
    private authState:AuthStateService,
    private jwt:JwtService
  ){}
  ngOnInit(): void {
      if(this.jwt.isLoggedIn()){
        this.auth.getUser().subscribe({
          next:user=>this.authState.setUser(user),
          error:()=>this.auth.logout()
        })
      }
  }
  title = 'angularapp';
}
