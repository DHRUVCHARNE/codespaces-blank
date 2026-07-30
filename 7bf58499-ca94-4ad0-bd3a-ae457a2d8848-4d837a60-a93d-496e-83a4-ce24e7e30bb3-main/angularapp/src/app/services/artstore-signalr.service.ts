import { Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { environment } from '../environment';
@Injectable({
  providedIn: 'root'
})
export class ArtStoreSignalrService {
  private apiUrl = `${environment.apiUrl}/artstore-tracking`;
  private hubConnection!: signalR.HubConnection;

  public async startConnection(): Promise<void> {

    if (
      this.hubConnection &&
      this.hubConnection.state === signalR.HubConnectionState.Connected
    ) {
      return;
    }


    this.hubConnection =
      new signalR.HubConnectionBuilder()
        .withUrl(
          this.apiUrl
        )
        .withAutomaticReconnect()
        .build();

    try {

      await this.hubConnection.start();



    }
    catch (err) {

      console.error('SignalR Error:', err);

    }
  }

  joinUserGroup(userId: number): void {

    this.hubConnection.invoke(
      'JoinUserGroup',
      userId.toString()
    )
      .catch(err => console.error(err));

  }

  listen(callback: any): void {

    this.hubConnection.off('OrderStatusUpdated');

    this.hubConnection.on(
      'OrderStatusUpdated',
      callback
    );

  }

  listenDashboard(callback: any): void {

    this.hubConnection.off(
      'DashboardUpdated'
    );
  
    this.hubConnection.on(
      'DashboardUpdated',
      callback
    );
  
  }

  listenNewOrder(callback: any): void {

    this.hubConnection.off(
      'NewOrderPlaced'
    );
  
    this.hubConnection.on(
      'NewOrderPlaced',
      callback
    );
  
  }

  listenOrderUpdated(callback: any): void {

    this.hubConnection.off(
      'OrderUpdated'
    );
  
    this.hubConnection.on(
      'OrderUpdated',
      callback
    );
  
  }

  listenOrderCancelled(callback: any): void {

    this.hubConnection.off(
      'OrderCancelled'
    );
  
    this.hubConnection.on(
      'OrderCancelled',
      callback
    );
  
  }
}