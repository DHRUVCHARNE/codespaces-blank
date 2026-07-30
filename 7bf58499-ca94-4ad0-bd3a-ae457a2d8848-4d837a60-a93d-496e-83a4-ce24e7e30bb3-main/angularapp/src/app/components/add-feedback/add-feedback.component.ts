import { Component, OnInit } from '@angular/core';
import { Feedback } from '../../models/feedback.model';
import { FeedbackService } from '../../services/feedback.service';
import { AuthService } from 'src/app/services/auth.service';
import { OrderService } from 'src/app/services/order.service';
import { Order } from 'src/app/models/order.model';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-add-feedback',
  templateUrl: './add-feedback.component.html',
  styleUrls: ['./add-feedback.component.css']
})
export class AddFeedbackComponent implements OnInit {

  feedbackText = '';
  selectedOrderId: number | null = null;
  rating = 0;
hoverRating = 0;

setRating(star: number): void {
  this.rating = star;
}

setHoverRating(star: number): void {
  this.hoverRating = star;
}

clearHoverRating(): void {
  this.hoverRating = 0;
}

get ratingText(): string {

  const currentRating =
    this.hoverRating || this.rating;

  switch (currentRating) {
    case 1:
      return 'Poor';
    case 2:
      return 'Fair';
    case 3:
      return 'Good';
    case 4:
      return 'Very Good';
    case 5:
      return 'Excellent';
    default:
      return 'Select Rating';
  }
}
  orders: Order[] = [];

  isLoadingOrders = true;
  isSubmitting = false;

  showSuccessPopup = false;
  submitted = false;

  feedbackSuggestions: string[] = [
    'Great quality',
    'Fast delivery',
    'Excellent packaging',
    'Value for money',
    'Could be improved'
  ];

  constructor(
    private feedbackService: FeedbackService,
    private authService: AuthService,
    private orderService: OrderService,
    private toastr:ToastrService
  ) { }

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    const userId = this.authService.getUserJwt().userId;
    console.log(`user:${this.authService.getUserJwt()}`)

    this.orderService.getOrdersByUser(userId).subscribe({
      next: (orders) => {
        console.log(`orders:${orders}`);
        this.orders = orders.filter(o => !o.feedback);
        console.log(`filtered_orders:${this.orders}`)
        this.isLoadingOrders = false;
      },
      error: (err) => {
        console.error(err);
        this.isLoadingOrders = false;
      }
    });
  }


  addSuggestion(text: string): void {
    if (!this.feedbackText.includes(text)) {
      this.feedbackText +=
        (this.feedbackText ? ' ' : '') + text;
    }
  }

  get isFormValid(): boolean {
    return !!(
      this.selectedOrderId &&
      this.feedbackText.trim().length >= 10 &&
      this.rating > 0
    );
  }

  get feedbackStrength(): string {

    const len = this.feedbackText.trim().length;

    if (len < 20) {
      return 'Poor';
    }

    if (len < 80) {
      return 'Good';
    }

    return 'Excellent';
  }

  submitFeedback(): void {

    this.submitted = true;

    if (!this.isFormValid) {
      return;
    }

    this.isSubmitting = true;

    const feedback = {
      userId: this.authService.getUserJwt().userId,
      orderId: this.selectedOrderId!,
      feedbackText: this.feedbackText.trim(),
      rating: this.rating,
      date: new Date()
    };

    this.feedbackService.addFeedback(feedback).subscribe({
      next: () => {

        this.showSuccessPopup = true;

        this.orders = this.orders.filter(
          order => order.id !== this.selectedOrderId
        );
        this.toastr.success("Added Feeback","Feedback");
        this.feedbackText = '';
        this.selectedOrderId = null;
        this.rating = 0;
        this.submitted = false;
        this.isSubmitting = false;
        

        setTimeout(() => {
          this.showSuccessPopup = false;
        }, 3000);
      },
      error: err => {
        console.error(err);
        this.isSubmitting = false;
        this.toastr.error("Failed to add Feeback","Feedback");
      }
    });
  }

  closePopup(): void {
    this.showSuccessPopup = false;
  }
}