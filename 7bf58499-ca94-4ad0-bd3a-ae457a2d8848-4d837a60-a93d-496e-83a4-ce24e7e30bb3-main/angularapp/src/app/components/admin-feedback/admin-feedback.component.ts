import { Component, OnInit } from '@angular/core';
import { Feedback } from '../../models/feedback.model';
import { FeedbackService } from '../../services/feedback.service';

@Component({
  selector: 'app-admin-feedback',
  templateUrl: './admin-feedback.component.html',
  styleUrls: ['./admin-feedback.component.css']
})
export class AdminFeedbackComponent implements OnInit {

  feedbacks: Feedback[] = [];
  filteredFeedbacks: Feedback[] = [];

  loading = true;

  searchTerm = '';
  selectedRating = 'all';
  sortOption = 'newest';

  averageRating = 0;
  fiveStarCount = 0;

  constructor(
    private feedbackService: FeedbackService
  ) {}

  ngOnInit(): void {
    this.loadFeedbacks();
  }

  loadFeedbacks(): void {

    this.feedbackService
      .getAllFeedbacks()
      .subscribe({

        next: (data) => {

          this.feedbacks = data || [];

          this.calculateStats();
          this.applyFilters();

          this.loading = false;
        },

        error: () => {
          this.loading = false;
        }
      });
  }

  calculateStats(): void {

    if (!this.feedbacks.length) {

      this.averageRating = 0;
      this.fiveStarCount = 0;

      return;
    }

    const total =
      this.feedbacks.reduce(
        (sum, fb) => sum + fb.rating,
        0
      );

    this.averageRating =
      Number((total / this.feedbacks.length).toFixed(1));

    this.fiveStarCount =
      this.feedbacks.filter(x => x.rating === 5).length;
  }

  applyFilters(): void {

    let data = [...this.feedbacks];

    if (this.searchTerm.trim()) {

      const search =
        this.searchTerm.toLowerCase();

      data = data.filter(item =>
        item.feedbackText?.toLowerCase().includes(search) ||
        item.userId?.toString().includes(search) ||
        item.orderId?.toString().includes(search)
      );
    }

    if (this.selectedRating !== 'all') {

      data = data.filter(
        item => item.rating === +this.selectedRating
      );
    }

    switch (this.sortOption) {

      case 'newest':

        data.sort(
          (a, b) =>
            new Date(b.date).getTime() -
            new Date(a.date).getTime()
        );
        break;

      case 'oldest':

        data.sort(
          (a, b) =>
            new Date(a.date).getTime() -
            new Date(b.date).getTime()
        );
        break;

      case 'highest':

        data.sort(
          (a, b) => b.rating - a.rating
        );
        break;

      case 'lowest':

        data.sort(
          (a, b) => a.rating - b.rating
        );
        break;
    }

    this.filteredFeedbacks = data;
  }

  getRatingLabel(rating: number): string {

    if (rating >= 4) {
      return 'Excellent';
    }

    if (rating === 3) {
      return 'Good';
    }

    return 'Needs Improvement';
  }
}