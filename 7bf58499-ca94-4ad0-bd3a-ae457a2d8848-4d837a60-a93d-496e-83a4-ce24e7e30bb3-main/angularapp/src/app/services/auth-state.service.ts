import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthStateService {
  private userSubject = new BehaviorSubject<User | null>(null);
  user$=this.userSubject.asObservable();

  get user():User | null {
    return this.userSubject.value;
  }
  setUser(user:User){
    this.userSubject.next(user);
  }
  clearUser(){
    this.userSubject.next(null);
  }
}
