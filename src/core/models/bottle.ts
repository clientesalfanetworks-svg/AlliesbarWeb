export interface Bottle {
  id?: string;
  name: string;
  brand: string;
  type: string;
  milliliters: number;
  retailPrice: number;
  photo?: string;
  cost: number;
  status: BottleStatus;
  category: string;
  color: string;
  height: number;
  countryOfOrigin: string;
  manufacture: string;
  barcode: string;
  container: string;
  QRCode?: string;
  productionDate: string; // Formato YYYY-MM-DD
}

export const bottleTypes: Record<string, string> = {
  DARK_BEER: "Dark Beer",
  RED_WINE: "Red Wine",
  TAMARIND_VODKA: "Tamarind Vodka",
};

export const bottleCategories: Record<string, string> = {
  WHISKEY: "Whiskey",
  TEQUILA: "Tequila",
  VODKA: "Vodka",
};

export const bottleColors: Record<string, string> = {
  BLACK: "Black",
  WHITE: "White",
};

export const bottleContainers: Record<string, string> = {
  BOTTLE: "Bottle",
  CAN: "Can",
};

export enum BottleStatus {
  IN_STOCK = "IN_STOCK",
  LOW = "LOW",
  EMPTY = "EMPTY",
}

export enum TypeBottle {
  DARK_BEER = "DARK BEER",
  RED_WINE = "RED WINE",
  TAMARIND_VODKA = "TAMARIND VODKA",
}

export enum CategoryBottle {
  WHISKEY = "WHISKEY",
  TEQUILA = "TEQUILA",
  VODKA = "VODKA",
}

export const BottleTypes: Record<string, string> = {
  DARK_BEER: "DARK BEER",
  RED_WINE: "RED WINE",
  TAMARIND_VODKA: "TAMARIND VODKA",
};
