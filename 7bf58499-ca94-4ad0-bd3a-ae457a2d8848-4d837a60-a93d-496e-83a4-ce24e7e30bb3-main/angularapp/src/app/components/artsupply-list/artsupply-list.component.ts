import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ArtSupplyService } from 'src/app/services/artsupply.service';

@Component({
  selector: 'app-artsupply-list',
  templateUrl: './artsupply-list.component.html',
  styleUrls: ['./artsupply-list.component.css']
})
export class ArtSupplyListComponent implements OnInit {

  artSupplies: any[] = [];
  allArtSupplies: any[] = [];

  successMessage = '';
  errorMessage = '';

  stockToAdd = 0;

  isLoading = true;
  isUpdatingStock = false;

  constructor(
    private artSupplyService: ArtSupplyService,
    private router: Router,
    private toastr:ToastrService
  ) { }

  ngOnInit(): void {
    this.loadArtSupplies();
  }

  loadArtSupplies(): void {

    this.isLoading = true;

    this.artSupplyService.getArtSupplies().subscribe({
      next: (data) => {

        this.artSupplies = data;
        this.allArtSupplies = [...data];

        this.isLoading = false;
      },
      error: (err) => {

        console.error(err);

        this.errorMessage = 'Failed to load art supplies';
        this.isLoading = false;
      }
    });
  }

  searchArtSupplies(event: any): void {

    const searchText = event.target.value.toLowerCase();

    if (!searchText) {
      this.artSupplies = [...this.allArtSupplies];
      return;
    }

    this.artSupplies = this.allArtSupplies.filter(item =>
      item.name.toLowerCase().includes(searchText)
    );
  }

  sortArtSupplies(event: any): void {

    const value = event.target.value;

    switch (value) {

      case 'name':
        this.artSupplies.sort((a, b) =>
          a.name.localeCompare(b.name));
        break;

      case 'priceAsc':
        this.artSupplies.sort((a, b) =>
          a.price - b.price);
        break;

      case 'priceDesc':
        this.artSupplies.sort((a, b) =>
          b.price - a.price);
        break;

      case 'stockAsc':
        this.artSupplies.sort((a, b) =>
          a.stockCount - b.stockCount);
        break;

      case 'stockDesc':
        this.artSupplies.sort((a, b) =>
          b.stockCount - a.stockCount);
        break;
    }
  }

  updateAllStock(): void {

    if (this.stockToAdd <= 0) {

      this.errorMessage =
        'Please enter a valid stock quantity';

      setTimeout(() => {
        this.errorMessage = '';
      }, 3000);
      return;
    }

    this.isUpdatingStock = true;

    this.artSupplyService
      .updateAllStock(this.stockToAdd)
      .subscribe({
        next: () => {

          this.isUpdatingStock = false;

          this.successMessage =
            'All stock updated successfully';
          this.toastr.success(this.successMessage,"Stock Update");
          this.loadArtSupplies();

          this.stockToAdd = 0;

          setTimeout(() => {
            this.successMessage = '';
          }, 3000);
        },
        error: (err) => {

          console.error(err);

          this.isUpdatingStock = false;

          this.errorMessage =
            'Failed to update stock';
            this.toastr.success(this.errorMessage,"Stock Update");
          setTimeout(() => {
            this.errorMessage = '';
          }, 3000);
        }
      });
  }

  editArtSupply(id: number): void {

    this.router.navigate([
      '/edit-art-supply',
      id
    ]);
  }

  deleteArtSupply(id: number): void {

    this.artSupplyService
      .deleteArtSupply(id)
      .subscribe({
        next: () => {

          this.successMessage =
            'Art Supply deleted successfully';
          this.toastr.success(this.successMessage,"Art Supply");
          this.loadArtSupplies();

          setTimeout(() => {
            this.successMessage = '';
          }, 3000);
        },
        error: (err) => {

          console.error(err);

          this.errorMessage =
            'Failed to delete art supply';
          this.toastr.error(this.errorMessage,"Art Supply");
          setTimeout(() => {
            this.errorMessage = '';
          }, 3000);
        }
      });
  }
}