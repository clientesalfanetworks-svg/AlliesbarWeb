import type { Inventory } from "./inventory";

export interface LabelInventory {
    id: number;
    QR: string;
    inventory: Inventory;
}