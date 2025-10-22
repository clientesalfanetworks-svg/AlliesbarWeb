import type { Status } from "./user";

export interface CreateCocktail {
    name: string;
    price_sale: number;
    cost: number;
    photo?: string;
    isAlcoholic: boolean;
    category: CategoryCocktailMenu;
    status: Status;
    bottles?: CocktailBottleDto[];
    supplies?: CocktailSupplyDto[];
    id_user: number;
}

export interface UpdateCocktail {
    name?: string;
    price_sale?: number;
    cost?: number;
    photo?: string;
    isAlcoholic?: boolean;
    category?: CategoryCocktailMenu;
    status?: Status;
    bottles?: CocktailBottleDto[];
    supplies?: CocktailSupplyDto[];
    id_user?: number;
}

export interface FilterCocktail {
    id?: number;
    id_user?: number;
    name?: string;
    category?: CategoryCocktailMenu;
    status?: Status;
    isAlcoholic?: boolean;
    price_sale_min?: number;
    price_sale_max?: number;
    activatePaginated?: boolean;
    search?: string;
}

export interface PaginateCocktailQuery extends FilterCocktail {
    page?: number;
    limit?: number;
}

export interface Cocktail {
    id: number;
    name: string;
    price_sale?: number;
    cost?: number;
    category?: string;
    isAlcoholic?: boolean;
    status?: string;
    photo?: string;
    DetailtCocktailBottle?: DetailtCocktailBottle[];
    DetailtCocktailSupplies?: DetailtCocktailSupplies[];
    cretedAt?: string;
    updatedAt?: string;
}

export enum CategoryCocktailMenu {
    CLASSIC = "CLASSIC",
    CONTEMPORARY = "CONTEMPORARY",
    TIKI = "TIKI",
    MOCKTAIL = "MOCKTAIL",
    SEASONAL = "SEASONAL",
    FROZEN = "FROZEN",
    SPARKLING = "SPARKLING",
    HOT = "HOT",
    CRAFT = "CRAFT",
}

export const CategoryCocktailMenuOptions: Record<string, string> = {
    [CategoryCocktailMenu.CLASSIC]: "Classic",
    [CategoryCocktailMenu.CONTEMPORARY]: "Contemporary",
    [CategoryCocktailMenu.TIKI]: "Tiki",
    [CategoryCocktailMenu.MOCKTAIL]: "Mocktail",
    [CategoryCocktailMenu.SEASONAL]: "Seasonal",
    [CategoryCocktailMenu.FROZEN]: "Frozen",
    [CategoryCocktailMenu.SPARKLING]: "Sparkling",
    [CategoryCocktailMenu.HOT]: "Hot",
    [CategoryCocktailMenu.CRAFT]: "Craft",
};

export interface DetailtCocktailBottle {
    id?: number;
    id_bottle: number;
    amount_ml: number;
    bottle?: {
        id: number;
        name: string;
        type?: string;
        category?: string;
    }
}

export interface DetailtCocktailSupplies {
    id?: number;
    id_supplies: number;
    supplies?: {
        id: number;
        name: string;
        type?: string;
    }
}

export interface CocktailBottleDto {
    id_bottle: number;
    amount_ml: number;
}
export interface CocktailSupplyDto {
    id_supplies: number;
}
