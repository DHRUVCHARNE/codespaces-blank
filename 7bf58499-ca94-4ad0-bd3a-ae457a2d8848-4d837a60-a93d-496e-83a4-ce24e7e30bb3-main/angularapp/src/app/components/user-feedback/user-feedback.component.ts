import { Component, OnInit } from '@angular/core';
import { FeedbackService } from '../../services/feedback.service';
import { AuthService } from '../../services/auth.service';
import { Feedback } from 'src/app/models/feedback.model';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-user-feedback',
  templateUrl: './user-feedback.component.html',
  styleUrls: ['./user-feedback.component.css']
})
export class UserFeedbackComponent implements OnInit {

  feedback: Feedback = {
    userId: 0,
    feedbackText: '',
    date: new Date(),
    orderId: 0,
    rating: 0
  };

  feedbacks: Feedback[] = [];
  filteredFeedbacks: Feedback[] = [];

  searchTerm = '';
  selectedRating = 'all';
  sortOption = 'newest';

  successMessage = '';
  errorMessage = '';

  averageRating = 0;

  constructor(
    private feedbackService: FeedbackService,
    private authService: AuthService,
    private toastr:ToastrService
  ) {}

  ngOnInit(): void {
    const user = this.authService.getUserJwt();

    if (user) {
      this.feedback.userId = user.userId;
      this.loadFeedbacks();
    }
  }

  loadFeedbacks(): void {

    const user = this.authService.getUserJwt();

    if (!user) {
      this.feedbacks = [];
      this.filteredFeedbacks = [];
      return;
    }

    this.feedbackService.getUserFeedbacks(user.userId)
      .subscribe({
        next: (data: any[]) => {
          this.feedbacks = data || [];
          this.calculateAverage();
          this.applyFilters();
        },
        error: () => {
          this.feedbacks = [];
          this.filteredFeedbacks = [];
        }
      });
  }

  calculateAverage(): void {

    if (!this.feedbacks.length) {
      this.averageRating = 0;
      return;
    }

    const total = this.feedbacks.reduce(
      (sum, feedback) => sum + feedback.rating,
      0
    );

    this.averageRating =
      Number((total / this.feedbacks.length).toFixed(1));
  }

  applyFilters(): void {

    let data = [...this.feedbacks];

    if (this.searchTerm.trim()) {
      data = data.filter(item =>
        item.feedbackText
          ?.toLowerCase()
          .includes(this.searchTerm.toLowerCase())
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
        data.sort((a, b) => b.rating - a.rating);
        break;

      case 'lowest':
        data.sort((a, b) => a.rating - b.rating);
        break;
    }

    this.filteredFeedbacks = data;
  }

  deleteFeedback(id: number): void {

    
    this.feedbackService.deleteFeedback(id)
      .subscribe({
        next: () => {
          this.successMessage =
            'Feedback deleted successfully';
          this.toastr.success(this.successMessage,"Feedback");
          this.loadFeedbacks();
        },
        error: () => {
          this.errorMessage =
            'Unable to delete feedback';
          this.toastr.error(this.errorMessage,"Feedback")
        }
      });
  }

  getRatingLabel(rating: number): string {

    switch(rating){
      case 1:
          return "Poor";
      case 2:
          return "Needs Improvement";
      case 3:
          return "Good";
      case 4:
          return "Very Good";
      default:
        return "Excellent"
    }
  }
}