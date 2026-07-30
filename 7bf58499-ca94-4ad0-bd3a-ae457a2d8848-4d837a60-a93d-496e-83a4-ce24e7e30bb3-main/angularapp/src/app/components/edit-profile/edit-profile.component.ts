import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UserService } from 'src/app/services/user.service';
import { AuthService } from 'src/app/services/auth.service';
import { AuthStateService } from 'src/app/services/auth-state.service';
import { User } from 'src/app/models/user.model';
import { JwtService } from 'src/app/services/jwt.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-edit-profile',
  templateUrl: './edit-profile.component.html',
  styleUrls: ['./edit-profile.component.css']
})
export class EditProfileComponent implements OnInit {

  profileForm!: FormGroup;

  userId!: number;
  userRole!: string;

  loading = false;
  successMessage = '';
  errorMessage = '';

  imagePreview: string | null = null;
 
  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private userService: UserService,
    private jwt:JwtService,
    private authStateService:AuthStateService,
    private toastr:ToastrService
  ) { }
  ngOnInit(): void {
    this.profileForm = this.fb.group({
      username: [{ value: '', disabled: true }],

      email: [{ value: '', disabled: true }],

      mobileNumber: [
        '',
        [
          Validators.required,
          Validators.pattern('^[6-9][0-9]{9}$')
        ]
      ],

      password: [''],

      confirmPassword: ['']
    });

    this.loadUser();
  }
user : User = {
  username: '',
  email: '',
  password: '',
  mobileNumber: '',
  userRole: '',
  imageUrl: ''
}
getUserInitials(): string {

  const username =
    this.jwt.getUsername();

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
    this.jwt.getUsername() || 'User';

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

imageUrl:string;
  loadUser() {

    this.authStateService.user$.subscribe({
  
      next: (user) => {
        this.imageUrl=user.imageUrl;

        this.userId = user.userId;
        this.userRole = user.userRole;

        this.profileForm.patchValue({
          username: user.username,
          email: user.email,
          mobileNumber: user.mobileNumber
        });

      },

      error: (err) => {

        console.error(err);
        this.errorMessage = 'Failed to load profile';

      }

    });

  }

  allowOnlyNumbers(event: KeyboardEvent): void {

    const charCode = event.which
      ? event.which
      : event.keyCode;

    if (
      charCode < 48 ||
      charCode > 57
    ) {
      event.preventDefault();
    }

  }
  onFileSelected(event: any): void {

    const file = event.target.files[0];
  
    console.log('FILE:', file);
  
    if (!file) {
      console.log('No file selected');
      return;
    }
  
    const reader = new FileReader();
  
    reader.onload = () => {
      console.log('RESULT:', reader.result);
  
      this.imagePreview = reader.result as string;
      this.user.imageUrl = this.imagePreview;
  
      console.log('IMAGE URL:', this.user.imageUrl);
    };
  
    reader.readAsDataURL(file);
  }

  updateProfile() {

    this.errorMessage = '';
    this.successMessage = '';

    if (this.profileForm.invalid) {

      this.profileForm.markAllAsTouched();
      return;

    }

    const password =
      this.profileForm.get('password')?.value;

    const confirmPassword =
      this.profileForm.get('confirmPassword')?.value;

    if (password && password !== confirmPassword) {

      this.errorMessage =
        'Passwords do not match';

      return;
    }

    const payload = {

      userId: this.userId,

      username:
        this.profileForm.get('username')?.value,

      email:
        this.profileForm.get('email')?.value,

      userRole:
        this.userRole,

      mobileNumber:
        this.profileForm.value.mobileNumber,

      // password:
      //   password,
      imageUrl:this.user.imageUrl

    };
    // console.log(`Payload:`,payload);
    // console.log('IMAGE IN PAYLOAD', payload.imageUrl);

    this.loading = true;

    this.userService
      .updateUser(this.userId, payload)
      .subscribe({

        next: () => {

          this.loading = false;

          this.successMessage =
            'Profile updated successfully';
          this.toastr.success(this.successMessage,"Profile Update")
          if(this.jwt.isLoggedIn()){
        this.authService.getUser().subscribe({
          next:user=>this.authStateService.setUser(user),
          error:()=>this.authService.logout()
        })
      }
          

          this.profileForm.patchValue({
            password: '',
            confirmPassword: ''
          });

        },

        error: (err) => {

          this.loading = false;

          console.error(err);

          this.errorMessage =
            'Profile update failed';
            this.toastr.error(this.errorMessage,"Profile Update")

        }

      });
  }
}