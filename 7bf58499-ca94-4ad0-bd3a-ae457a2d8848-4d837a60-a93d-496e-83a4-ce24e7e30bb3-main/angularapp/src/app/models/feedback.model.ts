import { Order } from "./order.model";
import { User } from "./user.model";

export interface Feedback{
    feedbackId?:number;
    userId:number;
    feedbackText:string;
    rating:number;
    date:Date;
    user?:User;
    orderId:number;
    order?:Order;
}