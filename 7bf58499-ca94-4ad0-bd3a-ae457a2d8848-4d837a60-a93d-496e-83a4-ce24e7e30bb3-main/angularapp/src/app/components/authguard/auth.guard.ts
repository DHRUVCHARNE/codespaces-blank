import { CanActivateFn, Router } from '@angular/router';
import { JwtService } from 'src/app/services/jwt.service';
import { inject } from '@angular/core';
export const authGuard: CanActivateFn = (route, state) => {
  let jwtService:JwtService = inject(JwtService);
  let router:Router = inject(Router);
  if(jwtService.isLoggedIn()) return true;
  router.navigate(['/login']);
  return false;
};
