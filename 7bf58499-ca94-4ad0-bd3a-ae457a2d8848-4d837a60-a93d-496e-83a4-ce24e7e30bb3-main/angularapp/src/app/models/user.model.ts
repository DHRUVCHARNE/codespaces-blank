export interface User{
    userId?: number;
    username: string;
    email:string;
    password: string;
    mobileNumber: string;
    userRole: string;
    imageUrl?:string
}