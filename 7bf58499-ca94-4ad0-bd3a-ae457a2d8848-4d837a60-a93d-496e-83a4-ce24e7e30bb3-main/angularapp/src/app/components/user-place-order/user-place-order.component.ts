import { Component, OnInit, Optional } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { ArtSupply } from '../../models/artsupply.model';
import { Order } from '../../models/order.model';

import { ArtSupplyService } from 'src/app/services/artsupply.service';
import { OrderService } from '../../services/order.service';
import { AuthService } from 'src/app/services/auth.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-user-place-order',
  templateUrl: './user-place-order.component.html',
  styleUrls: ['./user-place-order.component.css']
})
export class UserPlaceOrderComponent implements OnInit {

  quantity = 1;
  total = 0;
  artSupply!: ArtSupply;

  constructor(
    @Optional() private route: ActivatedRoute,
    private router: Router,
    private artService: ArtSupplyService,
    private orderService: OrderService,
    private authService:AuthService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {

    if (!this.route) {
      return;
    }

    const id = Number(
      this.route.snapshot.paramMap.get('id')
    );

    if (!id) {
      return;
    }

    this.artService
      .getArtSupplyById(id)
      .subscribe(data => {

        this.artSupply = data;
        this.calculateTotal();

      });
  }

  increase(): void {

    if (
      this.artSupply &&
      this.quantity < this.artSupply.stockCount
    ) {

      this.quantity++;
      this.calculateTotal();

    }
  }

  decrease(): void {

    if (this.quantity > 1) {

      this.quantity--;
      this.calculateTotal();

    }
  }

  calculateTotal(): void {

    this.total =
      (this.artSupply?.price ?? 0) * this.quantity;

  }

  placeOrder(): void {

    if (!this.artSupply) {
      return;
    }

    const order: Order = {

      userId: this.authService.getUserJwt().userId,

      totalAmount: this.total,

      status: 'Pending',

      orderItems: [
        {
          artSupplyId: this.artSupply.id!,
          quantity: this.quantity,
          price: this.artSupply.price!
        }
      ]
    };

    this.orderService
      .createOrder(order)
      .subscribe(() => {

        this.toastr.success(`Order placed successfully!`);

        this.router.navigate([
          'my-orders'
        ]);
      });
  }

  cancel(): void {

    this.router.navigate([
      '/art-supplies'
    ]);

  }
}