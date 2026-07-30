export interface ArtSupply{
    id?:number;
    name:string;
    description?:string;
    price:number | null;
    imageUrl?:string;
    stockCount:number;
    category:string;
    brand:string;
    
}