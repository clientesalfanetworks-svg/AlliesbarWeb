export interface Bottle {
  id?: number;
  id_user?: number;
  name?: string;
  brand?: string;
  type?: TypeBottleClient;
  category?: CategoryBottleClient | string;
  milliliters?: number;
  retailPrice?: number;
  photo?: string;
  cost?: number;
  status?: BottleStatus;
  color?: ColorClient | string;
  height?: number;
  countryOfOrigin?: string;
  manufacture?: string;
  barcode?: string;
  container?: string;
  QRCode?: string;
  productionDate?: string; // Formato YYYY-MM-DD
}

// enums / constantes actualizadas según el schema Prisma
export enum TypeBottleClient {
  DARK_BEER = "DARK_BEER",
  RED_WINE = "RED_WINE",
  LIGHT_BEER = "LIGHT_BEER",
  WINE_ROSE = "WINE_ROSE",
  WINE_BLANC = "WINE_BLANC",
  TAMARIND_VODKA = "TAMARIND_VODKA",
  DARK = "DARK",
  CLEAR = "CLEAR",
  LIGHT = "LIGHT",
  CRAFT = "CRAFT",
  WHITE = "WHITE",
  ROSE = "ROSÉ",
  RED = "RED",
  ORANGE = "ORANGE",
  FLAVORED = "FLAVORED",
  GOLD = "GOLD",
  AGED = "AGED",
  OLD = "OLD",
  EXTRA_OLD = "EXTRA_OLD",
  NATURAL = "NATURAL",
  FERMENTED = "FERMENTED",
  PASTEURIZED = "PASTEURIZED",
  SPARKLING = "SPARKLING",
}

export enum StatusCount {
  IN_STOCK = "IN_STOCK",
  LOW = "LOW",
  EMPTY = "EMPTY",
}

export enum CategoryBottleClient {
  WHISKEY = "WHISKEY",
  WHISKY = "WHISKY",
  VODKA = "VODKA",
  RUM = "RUM",
  TEQUILA = "TEQUILA",
  MEZCAL = "MEZCAL",
  GIN = "GIN",
  AGUARDIENTE = "AGUARDIENTE",
  BRANDY = "BRANDY",
  COGNAC = "COGNAC",
  WINE = "WINE",
  BEER = "BEER",
  CIDER = "CIDER",
  SAKE = "SAKE",
  MEAD = "MEAD",
  PISCO = "PISCO",
  GRAPPA = "GRAPPA",
  BACANORA = "BACANORA",
  SOTOL = "SOTOL",
  RAICILLA = "RAICILLA",
  BAIJIU = "BAIJIU",
  SOJU = "SOJU",
  OUZO = "OUZO",
  RAKIA = "RAKIA",
  LIQUEUR = "LIQUEUR",
  AMARETTO = "AMARETTO",
  BAILEYS = "BAILEYS",
  LIMONCELLO = "LIMONCELLO",
  CHARTREUSE = "CHARTREUSE",
  PULQUE = "PULQUE",
  BOURBON = "BOURBON",
  MOONSHINE = "MOONSHINE",
  CACHAÇA = "CACHAÇA",
  FERNET = "FERNET",
  CLERICOT = "CLERICOT",
  CARAJILLO = "CARAJILLO",
  SUPPLIES = "SUPPLIES",
  LIQUOR = "LIQUOR",
}

export const bottleContainers: Record<string, string> = {
  BOTTLE: "Bottle",
  CAN: "Can",
};

export enum ColorClient {
  BLACK = "BLACK",
  WHITE = "WHITE",
}

// Estado sencillo para stock (mantengo compatibilidad con uso actual)
export enum BottleStatus {
  IN_STOCK = "IN_STOCK",
  LOW = "LOW",
  EMPTY = "EMPTY",
}

// helper maps para UI (puedes ajustar labels si quieres)
export const bottleTypes: Record<string, string> = {
  [TypeBottleClient.RED_WINE]: "Red Wine",
  [TypeBottleClient.TAMARIND_VODKA]: "Tamarind Vodka",
  [TypeBottleClient.DARK]: "Dark",
  [TypeBottleClient.CLEAR]: "Clear",
  [TypeBottleClient.LIGHT]: "Light",
  [TypeBottleClient.CRAFT]: "Craft",
  [TypeBottleClient.WHITE]: "White",
  [TypeBottleClient.ROSE]: "Rosé",
  [TypeBottleClient.RED]: "Red",
  [TypeBottleClient.ORANGE]: "Orange",
  [TypeBottleClient.FLAVORED]: "Flavored",
  [TypeBottleClient.GOLD]: "Gold",
  [TypeBottleClient.AGED]: "Aged",
  [TypeBottleClient.OLD]: "Old",
  [TypeBottleClient.EXTRA_OLD]: "Extra Old",
  [TypeBottleClient.NATURAL]: "Natural",
  [TypeBottleClient.FERMENTED]: "Fermented",
  [TypeBottleClient.PASTEURIZED]: "Pasteurized",
  [TypeBottleClient.SPARKLING]: "Sparkling",
};

export const bottleCategories: Record<string, string> = {
  [CategoryBottleClient.WINE]: "Wine",
  [CategoryBottleClient.BEER]: "Beer",
  [CategoryBottleClient.SUPPLIES]: "Supplies",
  [CategoryBottleClient.LIQUOR]: "Liquor",
};

export const bottleTypeCategories: Record<string, string> = {
  [CategoryBottleClient.RUM]: "Rum",
  [CategoryBottleClient.VODKA]: "Vodka",
  [CategoryBottleClient.WHISKEY]: "Whiskey",
  [CategoryBottleClient.WHISKY]: "Whisky",
  [CategoryBottleClient.TEQUILA]: "Tequila",
  [TypeBottleClient.LIGHT_BEER]: "Light Beer",
  [TypeBottleClient.WINE_ROSE]: "Rosé Wine",
  [TypeBottleClient.WINE_BLANC]: "Blanc Wine",
  [TypeBottleClient.DARK_BEER]: "Dark Beer",
  [CategoryBottleClient.MEZCAL]: "Mezcal",
  [CategoryBottleClient.GIN]: "Gin",
  [CategoryBottleClient.AGUARDIENTE]: "Aguardiente",
  [CategoryBottleClient.BRANDY]: "Brandy",
  [CategoryBottleClient.COGNAC]: "Cognac",
  [CategoryBottleClient.CIDER]: "Cider",
  [CategoryBottleClient.SAKE]: "Sake",
  [CategoryBottleClient.MEAD]: "Mead",
  [CategoryBottleClient.PISCO]: "Pisco",
  [CategoryBottleClient.GRAPPA]: "Grappa",
  [CategoryBottleClient.BACANORA]: "Bacanora",
  [CategoryBottleClient.SOTOL]: "Sotol",
  [CategoryBottleClient.RAICILLA]: "Raicilla",
  [CategoryBottleClient.BAIJIU]: "Baijiu",
  [CategoryBottleClient.SOJU]: "Soju",
  [CategoryBottleClient.OUZO]: "Ouzo",
  [CategoryBottleClient.RAKIA]: "Rakia",
  [CategoryBottleClient.LIQUEUR]: "Liqueur",
  [CategoryBottleClient.AMARETTO]: "Amaretto",
  [CategoryBottleClient.BAILEYS]: "Baileys",
  [CategoryBottleClient.LIMONCELLO]: "Limoncello",
  [CategoryBottleClient.CHARTREUSE]: "Chartreuse",
  [CategoryBottleClient.PULQUE]: "Pulque",
  [CategoryBottleClient.BOURBON]: "Bourbon",
  [CategoryBottleClient.MOONSHINE]: "Moonshine",
  [CategoryBottleClient.FERNET]: "Fernet",
  [CategoryBottleClient.CLERICOT]: "Clericot",
  [CategoryBottleClient.CARAJILLO]: "Carajillo",
};

export const bottleColors: Record<string, string> = {
  [ColorClient.BLACK]: "Black",
  [ColorClient.WHITE]: "White",
};

// Interface de filtros para paginado (coincide con FilterClientBottleDto en backend)
export interface FilterClientBottle {
  id?: number;
  brand?: string;
  type?: TypeBottleClient | string;
  category?: CategoryBottleClient | string;
  color?: ColorClient | string;
  id_user?: number;
  barcode?: string;
  search?: string;
  activatePaginated?: boolean;
}

export interface ImportStatus {
  status: string;
  progress?: number;
  startedAt?: string;
  completedAt?: string;
  jobId?: string;
  message?: string;
  // results puede venir en distintas formas según la implementación del backend.
  results?: {
    total?: number;
    imported?: number;
    skipped?: number;
    errors?: string[];
    importedBottles?: any[];
    created?: number;
    updated?: number;
    unchanged?: number;
    failed?: number;
  };
}

// interfaz para actualización/edición de botella (payload para PUT/PATCH)
export interface UpdateBottlePayload {
  name?: string;
  type?: TypeBottleClient | string;
  category?: CategoryBottleClient | string;
  brand?: string;
  color?: ColorClient | string;
  milliliters?: number;
  height?: number | string;
  countryOfOrigin?: string;
  manufacture?: string; // fecha o texto libre según backend
  barcode?: string;
  QRCode?: string;
  productionDate?: string; // YYYY-MM-DD
  photo?: string; // URL o base64 según implementación
  cost?: number | string;
  container?: string;
  retailPrice?: number | string;
  global_id?: number;
  // opcionales adicionales que el backend pueda aceptar
  [key: string]: any;
}
