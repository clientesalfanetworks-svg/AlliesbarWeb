export interface Bottle {
    id?: string;
    name: string;
    brand: string;
    type: string;
    volume: number;
    price: number;
    imageUrl?: string;
    cost: number;
    status: BottleStatus; 
}
 

export enum BottleStatus {
    IN_STOCK = "IN_STOCK",
    LOW = "LOW",
    EMPTY = "EMPTY"
}