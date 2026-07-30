import { Component, OnInit } from '@angular/core';
import { Order } from '../../models/order.model';
import { OrderService } from '../../services/order.service';
import { ArtStoreSignalrService } from '../../services/artstore-signalr.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-admin-orders',
  templateUrl: './admin-orders.component.html',
  styleUrls: ['./admin-orders.component.css']
})
export class AdminOrdersComponent implements OnInit {

  orders: Order[] = [];
  filteredOrders: Order[] = [];

  loading = true;
  updatingOrderId: number | null = null;

  searchTerm = '';
  selectedStatus = 'All';

  statuses = [
    'Pending',
    'Confirmed',
    'Packed',
    'Shipped',
    'Delivered',
    'Cancelled'
  ];

  constructor(
    private orderService: OrderService,
    private signalrService: ArtStoreSignalrService,
    private toastr: ToastrService
  ) {}

  async ngOnInit(): Promise<void> {

    this.loadOrders();

    await this.signalrService.startConnection();

    this.signalrService.listenDashboard(() => {
      this.loadOrders();
    });

    this.signalrService.listenNewOrder(
      (orderId: number) => {

        this.loadOrders();

        this.toastr.success(
          `Order #${orderId} has been placed`,
          'New Order Received'
        );

      }
    );

    this.signalrService.listenOrderUpdated(
      (orderId: number, status: string) => {

        this.loadOrders();

        this.toastr.info(
          `Order #${orderId} updated to ${status}`,
          'Order Status Updated'
        );

      }
    );

    this.signalrService.listenOrderCancelled(
      (orderId: number) => {

        this.loadOrders();

        this.toastr.warning(
          `Order #${orderId} was cancelled`,
          'Order Cancelled'
        );

      }
    );
  }

  loadOrders(): void {

    this.loading = true;

    this.orderService.getAllOrders().subscribe({
      next: (orders) => {

        this.orders = orders.sort(
          (a, b) =>
            new Date(b.orderDate).getTime() -
            new Date(a.orderDate).getTime()
        );

        this.applyFilters();

        this.loading = false;
      },
      error: err => {
        console.error(err);
        this.loading = false;
      }
    });
  }

  applyFilters(): void {

    this.filteredOrders = this.orders.filter(order => {

      const search =
        order.user?.username?.toLowerCase()
          .includes(this.searchTerm.toLowerCase()) ||

        order.user?.email?.toLowerCase()
          .includes(this.searchTerm.toLowerCase()) ||

        order.id?.toString()
          .includes(this.searchTerm);

      const status =
        this.selectedStatus === 'All' ||
        order.status === this.selectedStatus;

      return search && status;
    });
  }

  changeStatus(order: Order): void {

    if (!order.id) return;

    this.updatingOrderId = order.id;

    this.orderService
      .updateOrder(order.id, order)
      .subscribe({
        next: updatedOrder => {

          const index = this.orders.findIndex(
            o => o.id === updatedOrder.id
          );

          if (index !== -1) {
            this.orders[index] = updatedOrder;
          }

          this.applyFilters();

          this.updatingOrderId = null;
        },

        error: err => {

          console.error(err);

          this.updatingOrderId = null;

          this.loadOrders();
        }
      });
  }

  getStatusClass(status: string): string {
    return status.toLowerCase();
  }

  get totalOrders(): number {
    return this.orders.length;
  }

  get totalRevenue(): number {
    return this.orders.reduce(
      (sum, order) => sum + order.totalAmount,
      0
    );
  }

  get pendingOrders(): number {
    return this.orders.filter(
      o => o.status === 'Pending'
    ).length;
  }

  trackByOrderId(_: number, order: Order) {
    return order.id;
  }

}