import { ArtSupply } from "./artsupply.model";

export interface OrderItem{

    id?: number;
    orderId?: number;
    artSupplyId: number;
    quantity: number;
    price: number;
    artSupply?: ArtSupply
    
}