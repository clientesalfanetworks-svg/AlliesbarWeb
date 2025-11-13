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
  existingBottles: number[],
  newBottles: number[],
  selectedCocktails: Array<{ id_cocktail: number; quantity: number }>,
  existingCocktails: Array<{ id_cocktail: number; quantity: number }>,
  deletedCocktails: number[],
  // Nuevos parámetros opcionales para pago
  amountPaid?: number,
  change?: number,
  isPaid?: boolean
): UpdatePointSaleDTO => {
  // 🔥 Calcular cambios en botellas
  const newBottlesData: PointSaleInventoryDtoUpdate[] = selectedBottles
    .filter((id) => !existingBottles.includes(id))
    .map((id) => ({
      id_inventory: id,
      isDelete: false,
    }));

  const deletedBottlesData: PointSaleInventoryDtoUpdate[] = existingBottles
    .filter((id) => !selectedBottles.includes(id))
    .map((id) => ({
      id_inventory: id,
      isDelete: true,
    }));

  // 🔥 Calcular solo los cambios en cocktails
  const cocktailChanges: PointSaleCocktailDtoUpdate[] = selectedCocktails
    .map((selected) => {
      const existing = existingCocktails.find(
        (c) => c.id_cocktail === selected.id_cocktail
      );

      // Si es nuevo cocktail, enviar la cantidad completa
      if (!existing) {
        return {
          id_cocktail: selected.id_cocktail,
          quantity: selected.quantity,
          isDelete: false,
        };
      }

      // Si ya existía, enviar solo la diferencia
      const quantityDelta = selected.quantity - existing.quantity;

      return {
        id_cocktail: selected.id_cocktail,
        quantity: Math.abs(quantityDelta), // Siempre positivo
        isDelete: quantityDelta < 0, // Si es negativo, es una eliminación parcial
      };
    })
    .filter((c) => c.quantity !== 0); // Filtrar los que no tienen cambios

  // Agregar cocktails marcados como eliminados completamente
  const deletedCocktailsData: PointSaleCocktailDtoUpdate[] = deletedCocktails.map((id) => ({
    id_cocktail: id,
    quantity: existingCocktails.find((c) => c.id_cocktail === id)?.quantity || 0,
    isDelete: true,
  }));

  // 🔥 Construir payload solo con datos que cambiaron
  const inventoriesPayload = [...newBottlesData, ...deletedBottlesData];
  const cocktailsPayload = [...cocktailChanges, ...deletedCocktailsData];

  return {
    client: clientName.trim(),
    payment_method: paymentMethod,
    isTax,
    amount_paid: amountPaid || 0,
    change: change || 0,
    isPaid: isPaid || false,
    inventories: inventoriesPayload.length > 0 ? inventoriesPayload : undefined,
    cocktails: cocktailsPayload.length > 0 ? cocktailsPayload : undefined,
  };
};

// Nueva función helper para construir payload de pago
export const buildPaymentPayload = (
  amountPaid: number,
  change: number
): Partial<UpdatePointSaleDTO> => {
  return {
    amount_paid: amountPaid,
    change: change,
    isPaid: true,
  };
};

export const getUniqueItems = <T>(items: T[]): T[] => {
  return Array.from(new Set(items));
};