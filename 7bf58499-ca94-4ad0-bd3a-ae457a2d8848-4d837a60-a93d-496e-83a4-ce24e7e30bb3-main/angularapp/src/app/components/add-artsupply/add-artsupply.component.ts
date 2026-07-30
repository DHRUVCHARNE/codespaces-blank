import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { ArtSupplyService } from '../../services/artsupply.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-add-artsupply',
  templateUrl: './add-artsupply.component.html',
  styleUrls: ['./add-artsupply.component.css']
})
export class AddArtSupplyComponent {

  successMessage = '';
  errorMessage = '';
  isSubmitting = false;

  imagePreview: string | null = null;

  categories: string[] = [
    'Painting',
    'Drawing',
    'Craft',
    'Sculpting',
    'Accessories'
  ];

  artSupply = {
    name: '',
    description: '',
    category: '',
    brand: '',
    price: 0,
    stockCount: 0,
    imageUrl: ''
  };

  constructor(
    private artSupplyService: ArtSupplyService,
    private router: Router,
    private toastr:ToastrService
  ) {}

  onFileSelected(event: any): void {

    const file = event.target.files[0];

    if (!file) {
      this.imagePreview = null;
      this.artSupply.imageUrl = '';
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      this.imagePreview = reader.result as string;
      this.artSupply.imageUrl = this.imagePreview;
    };

    reader.readAsDataURL(file);
  }

  onSubmit(form: NgForm): void {

    this.successMessage = '';
    this.errorMessage = '';

    if (form.invalid || !this.artSupply.imageUrl || this.artSupply.brand.trim()=="" || this.artSupply.category.trim()=="" || this.artSupply.description.trim()==""
    || this.artSupply.name.trim()=="") {
      return;
    }

    this.isSubmitting = true;

    this.artSupplyService
      .addArtSupply(this.artSupply)
      .subscribe({
        next: () => {

          this.successMessage =
            'Art Supply added successfully!';
          this.toastr.success(this.successMessage,"Added ArtSupply");

          this.errorMessage = '';
          this.isSubmitting = false;

          form.resetForm();

          this.artSupply = {
            name: '',
            description: '',
            category: '',
            brand: '',
            price: 0,
            stockCount: 0,
            imageUrl: ''
          };

          this.imagePreview = null;
      
          setTimeout(() => {
            this.router.navigate(['manage-art-supplies']);
          }, 1000);
        },

        error: () => {

          this.successMessage = '';

          this.errorMessage =
            'Failed to add art supply';
            this.toastr.error(this.errorMessage,"Failed to Add ArtSupply");

          this.isSubmitting = false;
        }
      });
  }
}