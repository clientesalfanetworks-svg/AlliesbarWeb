import type { CategoryBottleClient, TypeBottleClient } from "./bottle";
import type { CategoryCocktailMenu } from "./cocktail";
import type { InventoryStatus } from "./inventory";
import type { Status } from "./user";

export interface CreatePointSaleDTO {
    client: string;
    payment_method: PaymentMethod;
    cocktails?: PointSaleCocktailDto[];
    inventories?: PointSaleInventoryDto[];
    isTax?: boolean;
    id_sation: number;
}

export interface UpdatePointSaleDTO {
    client?: string;
    payment_method?: PaymentMethod;
    cocktails?: PointSaleCocktailDtoUpdate[];
    inventories?: PointSaleInventoryDtoUpdate[];
    isTax?: boolean;
    id_user?: number;
    id_sation?: number;
    amount_paid: number,
    change: number,
    isPaid: boolean,
}

export interface PointSaleCocktailDto {
    id_cocktail: number;
    quantity?: number;
}
export interface PointSaleInventoryDto {
    id_inventory: number;
}

export interface PointSaleCocktailDtoUpdate extends PointSaleCocktailDto {
    isDelete?: boolean;
}
export interface PointSaleInventoryDtoUpdate extends PointSaleInventoryDto {
    isDelete?: boolean;
}

export interface FilterPointSalesDto {
    id?: number;
    id_user?: number;
    client?: string;
    payment_method?: string;
    totalMin?: number;
    totalMax?: number;
    taxPresent?: boolean;
    id_station?: number;
    cocktail_id?: number;
    dateFrom?: string;
    dateTo?: string;
    inventory_id?: number;
    search?: string;
    activatePaginated?: boolean;
}

export enum PaymentMethod {
    CASH = "CASH",
    CREDIT_CARD = "CREDIT_CARD",
    DEBIT_CARD = "DEBIT_CARD",
    MOBILE_PAYMENT = "MOBILE_PAYMENT",
    BANK_TRANSFER = "BANK_TRANSFER",
    CHECK = "CHECK",
    DIGITAL_WALLET = "DIGITAL_WALLET",
}

export const PaymentMethodLabels: Record<string, string> = {
    [PaymentMethod.CASH]: "Cash",
    [PaymentMethod.CREDIT_CARD]: "Credit Card",
    [PaymentMethod.DEBIT_CARD]: "Debit Card",
    [PaymentMethod.MOBILE_PAYMENT]: "Mobile Payment",
    [PaymentMethod.BANK_TRANSFER]: "Bank Transfer",
    [PaymentMethod.CHECK]: "Check",
    [PaymentMethod.DIGITAL_WALLET]: "Digital Wallet",
}
export interface DetailtPointSaleCocktail {
    id: number,
    id_point_sale: number,
    id_cocktail: number,
    quantity: number,
    cocktailMenu: {
        name: string,
        price_sale: number,
        cost: number,
        photo: string,
        isAlcoholic: boolean,
        category: CategoryCocktailMenu,
        status: Status
    }
}

export interface DetailtPointSaleInventory {
    id: number,
    id_point_sale: number,
    id_inventory: number,
    quantity: number,
    inventory: {
        sale_price: number,
        status: InventoryStatus,
        remainingML: number,
        invoice_number: number,
        station: {
            id: number,
            type: string,
        },
        bottle: {
            id: number,
            name: string,
            type: TypeBottleClient,
            category: CategoryBottleClient
        }
    }
}

export interface PointSale {
    id: number,
    client: string,
    payment_method: string,
    total: number,
    amount_paid: number,
    change: number,
    isPaid: boolean,
    tax: number,
    id_user: number,
    id_station: number,
    DetailtPointSaleCocktail: DetailtPointSaleCocktail[],
    DetailtPointSaleInventory: DetailtPointSaleInventory[],
    user: {
        id: number,
        name: string,
        email: string
    }
    cretedAt: string,
}