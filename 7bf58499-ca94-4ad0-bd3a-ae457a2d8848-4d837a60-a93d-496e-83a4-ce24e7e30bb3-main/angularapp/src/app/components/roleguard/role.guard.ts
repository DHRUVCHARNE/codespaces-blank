import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { JwtService } from 'src/app/services/jwt.service';

export const roleGuard: CanActivateFn = (route, state) => {
  let jwt:JwtService = inject(JwtService);
  let router:Router = inject(Router);
  const roles = route.data['roles'] as string[];
  console.log("JWT Role: ",jwt.getRole());
  if(roles.includes(jwt.getRole()!)) return true;
  router.navigate(['/error']);
  return false;
};
