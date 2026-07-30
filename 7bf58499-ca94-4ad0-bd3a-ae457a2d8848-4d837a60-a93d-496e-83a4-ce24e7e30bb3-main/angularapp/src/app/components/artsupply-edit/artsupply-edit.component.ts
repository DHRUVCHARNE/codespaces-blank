import { Component, OnInit } from '@angular/core'; 
import { ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { ArtSupplyService } from 'src/app/services/artsupply.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-artsupply-edit',
  templateUrl: './artsupply-edit.component.html',
  styleUrls: ['./artsupply-edit.component.css']
})
export class ArtSupplyEditComponent implements OnInit {

  artSupply: any = {};
  artSupplyId!: number;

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

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private artSupplyService: ArtSupplyService,
    private toastr:ToastrService
  ) {}

  ngOnInit(): void {

    this.artSupplyId = Number(
      this.route.snapshot.paramMap.get('id')
    );

    this.loadArtSupply();
  }

  loadArtSupply(): void {

    this.artSupplyService
      .getArtSupplyById(this.artSupplyId)
      .subscribe({
        next: (data) => {
          this.artSupply = data;
          this.imagePreview = data.imageUrl;
        },
        error: () => {
          this.errorMessage = 'Failed to load art supply';
        }
      });
  }

  onFileSelected(event: any): void {

    const file = event.target.files[0];

    if (!file) {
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

    if (
      form.invalid ||
      !this.artSupply.imageUrl ||
      this.artSupply.name.trim() === '' ||
      this.artSupply.description.trim() === '' ||
      this.artSupply.brand.trim() === '' ||
      this.artSupply.category.trim() === ''
    ) {
      return;
    }

    this.isSubmitting = true;

    this.artSupplyService
      .updateArtSupply(this.artSupplyId, this.artSupply)
      .subscribe({

        next: () => {

          this.successMessage =
            'Art Supply updated successfully';
          this.toastr.success(this.successMessage,"Art Supply Edit");

          this.isSubmitting = false;

          setTimeout(() => {
            this.router.navigate(['/manage-art-supplies']);
          }, 1000);
        },

        error: () => {

          this.errorMessage =
            'Failed to update art supply';
            this.toastr.error(this.errorMessage,"Art Supply Edit");
          this.isSubmitting = false;
        }

      });

  }

  cancel(): void {
    this.router.navigate(['/manage-art-supplies']);
  }

}
