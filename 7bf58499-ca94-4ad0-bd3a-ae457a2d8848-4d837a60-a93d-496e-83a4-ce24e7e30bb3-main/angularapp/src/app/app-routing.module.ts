import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { HomeComponent } from './components/home/home.component';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { ErrorComponent } from './components/error/error.component';

import { EditProfileComponent } from './components/edit-profile/edit-profile.component';
import { UserArtSupplyListComponent } from './components/user-artsupply-list/user-artsupply-list.component';
import { UserPlaceOrderComponent } from './components/user-place-order/user-place-order.component';
import { UserOrdersComponent } from './components/user-orders/user-orders.component';
import { AddFeedbackComponent } from './components/add-feedback/add-feedback.component';
import { UserFeedbackComponent } from './components/user-feedback/user-feedback.component';
import { VerifyEmailComponent } from './components/verify-email/verify-email.component';
import { ArtSupplyListComponent } from './components/artsupply-list/artsupply-list.component';
import { AddArtSupplyComponent } from './components/add-artsupply/add-artsupply.component';
import { ArtSupplyEditComponent } from './components/artsupply-edit/artsupply-edit.component';
import { AdminOrdersComponent } from './components/admin-orders/admin-orders.component';
import { AdminFeedbackComponent } from './components/admin-feedback/admin-feedback.component';
import { authGuard } from './components/authguard/auth.guard';
import { roleGuard } from './components/roleguard/role.guard';
import { ForgotPasswordComponent } from './components/forgot-password/forgot-password.component';
import { VerifyResetOtpComponent } from './components/verify-reset-otp/verify-reset-otp.component';
import { ResetPasswordComponent } from './components/reset-password/reset-password.component';
import { ChangeEmailComponent } from './components/change-email/change-email.component';
const routes: Routes = [
  { path: '', component: HomeComponent },

  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'verify-email', component: VerifyEmailComponent },

  { path: 'forgot-password', component: ForgotPasswordComponent },

  { path: 'verify-reset-otp', component: VerifyResetOtpComponent },

  { path: 'reset-password', component: ResetPasswordComponent },


  // User Routes
  { path: 'art-supplies', component: UserArtSupplyListComponent },
  { path: 'place-order/:id', component: UserPlaceOrderComponent, canActivate: [authGuard, roleGuard], data: { roles: ['User'] } },
  { path: 'my-orders', component: UserOrdersComponent, canActivate: [authGuard, roleGuard], data: { roles: ['User'] } },
  { path: 'add-feedback', component: AddFeedbackComponent, canActivate: [authGuard, roleGuard], data: { roles: ['User'] } },
  { path: 'my-feedback', component: UserFeedbackComponent, canActivate: [authGuard, roleGuard], data: { roles: ['User'] } },
  { path: 'edit-profile', component: EditProfileComponent, canActivate: [authGuard, roleGuard], data: { roles: ['User','Admin'] } },

  // Admin Routes
  { path: 'manage-art-supplies', component: ArtSupplyListComponent, canActivate: [authGuard, roleGuard], data: { roles: ['Admin'] } },
  { path: 'add-art-supply', component: AddArtSupplyComponent, canActivate: [authGuard, roleGuard], data: { roles: ['Admin'] } },
  { path: 'edit-art-supply/:id', component: ArtSupplyEditComponent, canActivate: [authGuard, roleGuard], data: { roles: ['Admin'] } },
  { path: 'admin-orders', component: AdminOrdersComponent, canActivate: [authGuard, roleGuard], data: { roles: ['Admin'] } },
  { path: 'admin-feedback', component: AdminFeedbackComponent, canActivate: [authGuard, roleGuard], data: { roles: ['Admin'] } },

  { path: 'error', component: ErrorComponent },

  { path: '**', component: ErrorComponent }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }