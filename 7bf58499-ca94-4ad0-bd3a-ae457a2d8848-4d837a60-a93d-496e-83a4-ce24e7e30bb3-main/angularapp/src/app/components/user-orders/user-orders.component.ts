import { Component, OnInit } from '@angular/core';
import { OrderService } from '../../services/order.service';
import { AuthService } from '../../services/auth.service';
import { User } from 'src/app/models/user.model';
import { ArtStoreSignalrService } from '../../services/artstore-signalr.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-user-orders',
  templateUrl: './user-orders.component.html',
  styleUrls: ['./user-orders.component.css']
})
export class UserOrdersComponent implements OnInit {

  orders: any[] = [];
  userId = 0;
  item: any;
  loading = true;

  user?: User | null = null;

  constructor(
    private orderService: OrderService,
    private authService: AuthService,
    private signalrService: ArtStoreSignalrService,
    private toastr: ToastrService
  ) { }

  async ngOnInit(): Promise<void> {

    if (
      this.authService &&
      typeof this.authService.getUserJwt === 'function'
    ) {
      this.user = this.authService.getUserJwt();
    }
  
    this.userId = this.user?.userId ?? 0;
  
    if (this.userId > 0) {
  
      this.loadOrders();
  
      // Start SignalR Connection First
      await this.signalrService.startConnection();
  
      // Then Join Group
      this.signalrService.joinUserGroup(
        this.userId
      );
  
      // Listen For Updates
      this.signalrService.listen(
        (
          orderId: number,
          status: string
        ) => {
      
          const order = this.orders.find(
            x => Number(x.id) === Number(orderId)
          );
      
          if (order) {
            order.status = status;
          }
      
          this.toastr.success(
            `Order #${orderId} is ${status}`,
            'Order Updated',
            {
              timeOut: 3000,
              progressBar: true,
              closeButton: true
            }
          );
      
        }
      );
      
      this.signalrService.listenOrderCancelled(
        (orderId: number) => {
      
          this.orders =
            this.orders.filter(
              o => o.id !== orderId
            );
      
          this.toastr.warning(
            `Order #${orderId} was cancelled`,
            'Order Cancelled',
            {
              timeOut: 3000,
              progressBar: true,
              closeButton: true
            }
          );
      
        }
      );
  
    }
    else {
  
      this.orders = [];
      this.loading = false;
  
    }
  }

  loadOrders(): void {

    this.loading = true;

    this.orderService
      .getOrdersByUser(Number(this.userId))
      .subscribe({
        next: (data: any[]) => {

          this.orders = data || [];
          this.loading = false;

        },
        error: () => {

          this.orders = [];
          this.loading = false;

        }
      });
  }

  cancelOrder(id: number): void {

    // const confirmed = confirm(
    //   'Are you sure you want to cancel this order?'
    // );

    // if (!confirmed) {
    //   return;
    // }

    this.orderService
      .deleteOrder(id)
      .subscribe({
        next: () => {
          this.loadOrders();
          // this.toastr.success("Order Deleted Successfully","Order Update");
        }
      });
  }
}