// import { Component, OnInit } from '@angular/core';
// import { AuthService } from '../../services/auth.service';

// @Component({
//   selector: 'app-home',
//   templateUrl: './home.component.html',
//   styleUrls: ['./home.component.css']
// })
// export class HomeComponent implements OnInit {

//   isAdmin: boolean = false;
//   isUser: boolean = false;

//   constructor(private authService: AuthService) { }

//   ngOnInit(): void {
//     this.isAdmin = this.authService.isAdmin();
//     this.isUser = this.authService.isUser();
//   }

// }

import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {

  isAdmin = false;
  isUser = false;

  currentIndex = 2;

  images = [
    'assets/home.jpg',
    'assets/image2.webp',
    'assets/image3.jpg',
    'assets/image4.avif',
    'assets/images1.jpg'
  ];
  constructor(private authService: AuthService) {}

  ngOnInit(): void {

    this.isAdmin = this.authService.isAdmin();
    this.isUser = this.authService.isUser();

    setInterval(() => {
      this.currentIndex =
        (this.currentIndex + 1) % this.images.length;
    }, 2500);
  }

  getPosition(index: number): number {

    let position = index - this.currentIndex;

    if (position < -2) {
      position += this.images.length;
    }

    if (position > 2) {
      position -= this.images.length;
    }

    return position;
  }
}