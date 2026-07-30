import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class GlobalErrorService {

  constructor() { }
  getErrorMessage(err:HttpErrorResponse){
    if(err.status==0) return "Unable to connect to server";
    switch(err.status){
      case 400:
        return err.error || 'Bad Request';
      case 401:
        return 'Invalid email or password';
      case 403:
        return 'Access denied';
      case 404:
        return 'Resource not found';
      case 409:
        return 'User already exists';
      case 429:
        return "Too Many Requests, Please Try Again after some time";
      case 500:
        return 'Internal Server Error';
      default:
        return 'Something went wrong';
    }
  }
}
