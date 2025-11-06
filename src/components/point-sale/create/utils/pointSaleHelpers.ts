import type {
  CreatePointSaleDTO,
  UpdatePointSaleDTO,
  PointSaleCocktailDto,
  PointSaleInventoryDto,
  PointSaleCocktailDtoUpdate,
  PointSaleInventoryDtoUpdate,
} from "@/core/models/point-sale";
import { PaymentMethod } from "@/core/models/point-sale";

export const buildCreatePayload = (
  clientName: string,
  paymentMethod: PaymentMethod,
  isTax: boolean,
  selectedBottles: number[],
  selectedCocktails: PointSaleCocktailDto[],
  selectedStationId: number
): CreatePointSaleDTO => {
  const inventoriesPayload: PointSaleInventoryDto[] = selectedBottles.map((id) => ({
    id_inventory: id,
  }));

  return {
    client: clientName.trim(),
    payment_method: paymentMethod,
    isTax,
    inventories: inventoriesPayload.length > 0 ? inventoriesPayload : undefined,
    cocktails: selectedCocktails.length > 0 ? selectedCocktails : undefined,
    id_sation: selectedStationId,
  };
};

export const buildUpdatePayload = (
  clientName: string,
  paymentMethod: PaymentMethod,
  isTax: boolean,
  selectedBottles: number[],
  originalBottles: number[],
  deletedBottles: number[],
  selectedCocktails: PointSaleCocktailDto[],
  originalCocktails: PointSaleCocktailDto[],
  deletedCocktails: number[]
): UpdatePointSaleDTO => {
  const inventoriesPayload: PointSaleInventoryDtoUpdate[] = [];

  // Agregar eliminados
  deletedBottles.forEach((id) => {
    inventoriesPayload.push({ id_inventory: id, isDelete: true });
  });

  // Agregar nuevos
  selectedBottles.forEach((id) => {
    if (!originalBottles.includes(id)) {
      inventoriesPayload.push({ id_inventory: id, isDelete: false });
    }
  });

  const cocktailsPayload: PointSaleCocktailDtoUpdate[] = [];

  // Agregar eliminados
  deletedCocktails.forEach((id) => {
    cocktailsPayload.push({ id_cocktail: id, isDelete: true });
  });

  // Agregar nuevos o actualizados
  selectedCocktails.forEach((cocktail) => {
    const original = originalCocktails.find((c) => c.id_cocktail === cocktail.id_cocktail);
    if (!original || original.quantity !== cocktail.quantity) {
      cocktailsPayload.push({
        id_cocktail: cocktail.id_cocktail,
        quantity: cocktail.quantity,
        isDelete: false,
      });
    }
  });

  return {
    client: clientName.trim(),
    payment_method: paymentMethod,
    isTax,
    inventories: inventoriesPayload.length > 0 ? inventoriesPayload : undefined,
    cocktails: cocktailsPayload.length > 0 ? cocktailsPayload : undefined,
  };
};

export const getUniqueItems = <T>(items: T[]): T[] => {
  return Array.from(new Set(items));
};