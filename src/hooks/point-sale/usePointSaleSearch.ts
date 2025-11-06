import { useState, useEffect, useRef } from "react";
import { useInventories } from "@/context/InventoryContext";
import { useCocktails } from "@/context/CocktailContext";
import { InventoryStatus } from "@/core/models/inventory";
import { Status } from "@/core/models/user";

export const usePointSaleSearch = (currentStep: string, stationId: number | null) => {
    const {
        inventories,
        loading: inventoryLoading,
        fetchPaginatedInventories,
    } = useInventories();

    const {
        cocktails,
        loading: cocktailLoading,
        fetchPaginatedCocktails,
        updateFilters: updateCocktailFilters,
    } = useCocktails();

    const [inventorySearchTerm, setInventorySearchTerm] = useState("");
    const [cocktailSearchTerm, setCocktailSearchTerm] = useState("");

    const [debouncedInventorySearch, setDebouncedInventorySearch] = useState("");
    const [debouncedCocktailSearch, setDebouncedCocktailSearch] = useState("");

    const inventoryDebounceRef = useRef<NodeJS.Timeout | null>(null);
    const cocktailDebounceRef = useRef<NodeJS.Timeout | null>(null);

    // 🔥 NUEVO: Guardar las funciones de fetch en refs para evitar dependencias
    const fetchInventoriesRef = useRef(fetchPaginatedInventories);
    const fetchCocktailsRef = useRef(fetchPaginatedCocktails);
    const updateCocktailFiltersRef = useRef(updateCocktailFilters);

    // Actualizar refs cuando cambien las funciones
    useEffect(() => {
        fetchInventoriesRef.current = fetchPaginatedInventories;
    }, [fetchPaginatedInventories]);

    useEffect(() => {
        fetchCocktailsRef.current = fetchPaginatedCocktails;
        updateCocktailFiltersRef.current = updateCocktailFilters;
    }, [fetchPaginatedCocktails, updateCocktailFilters]);

    // 🔥 Efecto para aplicar debounce al término de búsqueda
    useEffect(() => {
        if (inventoryDebounceRef.current) {
            clearTimeout(inventoryDebounceRef.current);
        }

        inventoryDebounceRef.current = setTimeout(() => {
            setDebouncedInventorySearch(inventorySearchTerm);
        }, 500);

        return () => {
            if (inventoryDebounceRef.current) {
                clearTimeout(inventoryDebounceRef.current);
            }
        };
    }, [inventorySearchTerm]);

    // 🔥 Efecto para aplicar debounce al término de cocktails
    useEffect(() => {
        if (cocktailDebounceRef.current) {
            clearTimeout(cocktailDebounceRef.current);
        }

        cocktailDebounceRef.current = setTimeout(() => {
            setDebouncedCocktailSearch(cocktailSearchTerm);
        }, 500);

        return () => {
            if (cocktailDebounceRef.current) {
                clearTimeout(cocktailDebounceRef.current);
            }
        };
    }, [cocktailSearchTerm]);

    // 🔥 SOLUCIÓN: Usar ref para fetchPaginatedInventories
    useEffect(() => {
        if (!stationId || currentStep !== "inventory") {
            return;
        }

        // 👈 USAR LA REF en lugar de la función directa
        fetchInventoriesRef.current({
            id_station: stationId,
            status: InventoryStatus.NEW,
            search: debouncedInventorySearch || undefined,
            page: 1,
            limit: 10,
        });
    }, [debouncedInventorySearch, stationId, currentStep]); // 👈 SIN fetchPaginatedInventories

    // 🔥 SOLUCIÓN: Usar ref para cocktails
    useEffect(() => {
        if (currentStep !== "cocktails") {
            return;
        }
        // 👈 USAR LA REF
        updateCocktailFiltersRef.current({
            search: debouncedCocktailSearch || undefined,
            status: Status.ACTIVE,
            page: 1,
        });
        fetchCocktailsRef.current();
    }, [debouncedCocktailSearch, currentStep]); // 👈 SIN funciones del contexto

    const reset = () => {
        setInventorySearchTerm("");
        setCocktailSearchTerm("");
        setDebouncedInventorySearch("");
        setDebouncedCocktailSearch("");

        if (inventoryDebounceRef.current) {
            clearTimeout(inventoryDebounceRef.current);
        }
        if (cocktailDebounceRef.current) {
            clearTimeout(cocktailDebounceRef.current);
        }
    };

    return {
        inventories,
        inventoryLoading,
        inventorySearchTerm,
        setInventorySearchTerm,
        cocktails,
        cocktailLoading,
        cocktailSearchTerm,
        setCocktailSearchTerm,
        reset,
    };
};