import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { NavbarComponent } from './components/navbar/navbar.component';
import { HomeComponent } from './components/home/home.component';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { ErrorComponent } from './components/error/error.component';
import { UserArtSupplyListComponent } from './components/user-artsupply-list/user-artsupply-list.component';
import { UserPlaceOrderComponent } from './components/user-place-order/user-place-order.component';
import { UserOrdersComponent } from './components/user-orders/user-orders.component';
import { UserFeedbackComponent } from './components/user-feedback/user-feedback.component';
import { AuthInterceptor } from './components/authInterceptor/auth.interceptor';
import { AddArtSupplyComponent } from './components/add-artsupply/add-artsupply.component';
import { ArtSupplyListComponent } from './components/artsupply-list/artsupply-list.component';
import { ArtSupplyEditComponent } from './components/artsupply-edit/artsupply-edit.component';
import { AdminFeedbackComponent } from './components/admin-feedback/admin-feedback.component';
import { AdminOrdersComponent } from './components/admin-orders/admin-orders.component';
import { UsernavComponent } from './components/usernav/usernav.component';
import { AdminnavComponent } from './components/adminnav/adminnav.component';
import { AddFeedbackComponent } from './components/add-feedback/add-feedback.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { EditProfileComponent } from './components/edit-profile/edit-profile.component';

import { ToastrModule }
from 'ngx-toastr';
import { VerifyEmailComponent } from './components/verify-email/verify-email.component';
import { ForgotPasswordComponent } from './components/forgot-password/forgot-password.component';
import { VerifyResetOtpComponent } from './components/verify-reset-otp/verify-reset-otp.component';
import { ResetPasswordComponent } from './components/reset-password/reset-password.component';
import { ChangeEmailComponent } from './components/change-email/change-email.component';
@NgModule({
  declarations: [
    AppComponent,
    AddFeedbackComponent,
    HomeComponent,
    LoginComponent,
    RegisterComponent,
    ErrorComponent,
    UserArtSupplyListComponent,
    UserPlaceOrderComponent,
    UserOrdersComponent,
    UserFeedbackComponent,
    AddArtSupplyComponent,
    ArtSupplyEditComponent,
    ArtSupplyListComponent,
    AdminFeedbackComponent,
    AdminOrdersComponent,
    NavbarComponent,
    UsernavComponent,
    AdminnavComponent,
    VerifyEmailComponent,
    ForgotPasswordComponent,
    VerifyResetOtpComponent,
    ResetPasswordComponent,
    ChangeEmailComponent,
    EditProfileComponent

  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    HttpClientModule,
    ReactiveFormsModule,
    BrowserAnimationsModule,
    ToastrModule.forRoot()
  ],
  providers: [{
    provide:HTTP_INTERCEPTORS,
    useClass:AuthInterceptor,
    multi:true
  }],
  bootstrap: [AppComponent]
})
export class AppModule { }
