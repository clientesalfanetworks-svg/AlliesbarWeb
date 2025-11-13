import { useState, useEffect } from "react";
import type { CreatePointSaleDTO, UpdatePointSaleDTO, PointSale, PointSaleCocktailDto } from "@/core/models/point-sale";
import { PaymentMethod } from "@/core/models/point-sale";

export const usePointSaleForm = (mode: "create" | "edit", editData: PointSale | null) => {
  // Form state
  const [clientName, setClientName] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.CASH);
  const [isTax, setIsTax] = useState(true);

  // Selection state
  const [selectedStationId, setSelectedStationId] = useState<number | null>(null);
  const [selectedBottles, setSelectedBottles] = useState<number[]>([]);
  const [selectedCocktails, setSelectedCocktails] = useState<PointSaleCocktailDto[]>([]);

  // Edit mode tracking
  const [originalBottles, setOriginalBottles] = useState<number[]>([]);
  const [originalCocktails, setOriginalCocktails] = useState<PointSaleCocktailDto[]>([]);
  const [deletedBottles, setDeletedBottles] = useState<number[]>([]);
  const [deletedCocktails, setDeletedCocktails] = useState<number[]>([]);

  const stationId = mode === "edit" && editData ? editData.id_station : selectedStationId;

  // Load edit data
  useEffect(() => {
    if (mode === "edit" && editData) {
      setClientName(editData.client);
      setPaymentMethod(editData.payment_method as PaymentMethod);
      setIsTax(editData.tax > 0);

      const existingBottles = editData.DetailtPointSaleInventory?.map((item) => item.id_inventory) || [];
      setSelectedBottles(existingBottles);
      setOriginalBottles(existingBottles);

      const existingCocktails = editData.DetailtPointSaleCocktail?.map((item) => ({
        id_cocktail: item.id_cocktail,
        quantity: item.quantity,
      })) || [];
      setSelectedCocktails(existingCocktails);
      setOriginalCocktails(existingCocktails);
    }
  }, [mode, editData]);

  const toggleBottleSelection = (inventoryId: number) => {
    setSelectedBottles((prev) => {
      const isSelected = prev.includes(inventoryId);
      
      if (isSelected) {
        if (mode === "edit" && originalBottles.includes(inventoryId)) {
          setDeletedBottles((del) => [...del, inventoryId]);
        }
        return prev.filter((id) => id !== inventoryId);
      } else {
        if (mode === "edit" && deletedBottles.includes(inventoryId)) {
          setDeletedBottles((del) => del.filter((id) => id !== inventoryId));
        }
        return [...prev, inventoryId];
      }
    });
  };

  const handleCocktailQuantityChange = (cocktailId: number, quantity: number) => {
    setSelectedCocktails((prev) => {
      const existing = prev.find((c) => c.id_cocktail === cocktailId);
      
      if (existing) {
        if (quantity <= 0) {
          if (mode === "edit" && originalCocktails.find((c) => c.id_cocktail === cocktailId)) {
            setDeletedCocktails((del) => [...del, cocktailId]);
          }
          return prev.filter((c) => c.id_cocktail !== cocktailId);
        }
        return prev.map((c) => (c.id_cocktail === cocktailId ? { ...c, quantity } : c));
      } else if (quantity > 0) {
        if (mode === "edit" && deletedCocktails.includes(cocktailId)) {
          setDeletedCocktails((del) => del.filter((id) => id !== cocktailId));
        }
        return [...prev, { id_cocktail: cocktailId, quantity }];
      }
      return prev;
    });
  };

  const buildPayload = (): CreatePointSaleDTO | UpdatePointSaleDTO => {
    if (mode === "edit") {
      return {
        client: clientName.trim(),
        payment_method: paymentMethod,
        amount_paid: editData ? editData.amount_paid : 0,
        change: editData ? editData.change : 0,
        isPaid: editData ? editData.isPaid : false,
        isTax,
        inventories: [
          ...deletedBottles.map((id) => ({ id_inventory: id, isDelete: true })),
          ...selectedBottles
            .filter((id) => !originalBottles.includes(id))
            .map((id) => ({ id_inventory: id, isDelete: false })),
        ],
        cocktails: [
          ...deletedCocktails.map((id) => ({ id_cocktail: id, isDelete: true })),
          ...selectedCocktails
            .filter((c) => {
              const original = originalCocktails.find((oc) => oc.id_cocktail === c.id_cocktail);
              return !original || original.quantity !== c.quantity;
            })
            .map((c) => ({ id_cocktail: c.id_cocktail, quantity: c.quantity, isDelete: false })),
        ],
      };
    }

    return {
      client: clientName.trim(),
      payment_method: paymentMethod,
      isTax,
      inventories: selectedBottles.map((id) => ({ id_inventory: id })),
      cocktails: selectedCocktails,
      id_sation: selectedStationId!,
    };
  };

  const reset = () => {
    setClientName("");
    setPaymentMethod(PaymentMethod.CASH);
    setIsTax(true);
    setSelectedStationId(null);
    setSelectedBottles([]);
    setSelectedCocktails([]);
    setOriginalBottles([]);
    setOriginalCocktails([]);
    setDeletedBottles([]);
    setDeletedCocktails([]);
  };

  const canProceed = (selectedBottles.length > 0 || selectedCocktails.length > 0) && clientName.trim().length > 0;

  return {
    // State
    clientName,
    setClientName,
    paymentMethod,
    setPaymentMethod,
    isTax,
    setIsTax,
    selectedStationId,
    setSelectedStationId,
    selectedBottles,
    selectedCocktails,
    stationId,
    
    // Actions
    toggleBottleSelection,
    handleCocktailQuantityChange,
    buildPayload,
    reset,
    
    // Validation
    canProceed,
  };
};