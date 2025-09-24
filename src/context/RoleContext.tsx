import type { Permission, Role, RoleScope } from "@/core/models/role";
import type { PaginationState } from "@/lib/utils/pagination.types";
import { roleService } from "@/services/roleService";
import { createContext, useContext, useState } from "react";

export interface RoleFilters {
    search?: string;
    isActive?: boolean;
    scope?: RoleScope;
    page?: number;
    limit?: number;
}


interface RoleContextType {
    roles: Role[];
    loading: boolean;
    error: string | null;
    fetchRoles: () => Promise<void>;
    clearMessages: () => void;
    successMessage?: string | null;
    fetchPermissions: () => Promise<void>;
    availablePermissions: Permission[];
    createRole: (data: any) => Promise<void>;
    updateRole: (id: number, data: any) => Promise<void>;
    currentFilters: RoleFilters;
    updateFilters: (filters: Partial<RoleFilters>) => void;
    fetchPaginatedRoles: (filters?: RoleFilters) => Promise<void>;
    pagination: PaginationState;
}



const RoleContext = createContext<RoleContextType | undefined>(undefined);

export function RolesProvider({ children }: { children: React.ReactNode }) {
    const [roles, setRoles] = useState<Role[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [pagination, setPagination] = useState<PaginationState>({
        totalItems: 0,
        itemsPerPage: 10,
        currentPage: 1,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false,
        totalBottles: 0,
        available: 0,
        checkout: 0,
        others: 0
    });
    const [currentFilters, setCurrentFilters] = useState<RoleFilters>({
        search: "",
        isActive: undefined,
        scope: undefined,
        page: 1,
        limit: 10,
    });
    const [availablePermissions, setAvailablePermissions] = useState<Permission[]>([]);


    // Función para actualizar filtros
    const updateFilters = (newFilters: Partial<RoleFilters>) => {
        setCurrentFilters((prev) => ({
            ...prev,
            ...newFilters,
            // Si cambian los filtros que no son de paginación, resetear a la página 1
            page:
                newFilters.search !== undefined ||
                    newFilters.isActive !== undefined ||
                    newFilters.scope !== undefined
                    ? 1
                    : newFilters.page || prev.page,
        }));
    };

    // Nueva función para obtener roles paginados
    const fetchPaginatedRoles = async (filters?: RoleFilters) => {
        setLoading(true);
        clearMessages();

        const filtersToUse = filters || currentFilters;

        try {
            // Preparar los parámetros del filtro para la API
            const apiFilters: any = { ...filtersToUse };


            // Filtrar parámetros vacíos/undefined/null antes de enviarlos
            const cleanedFilters = Object.fromEntries(
                Object.entries(apiFilters).filter(([, value]) => {
                    // Mantener valores que no sean vacíos, undefined o null
                    return value !== "" && value !== undefined && value !== null;
                }),
            );


            const response = await roleService.getPaginateRoles(cleanedFilters);

            setRoles(response.items as Role[]);
            setPagination({
                ...response.pagination,
                totalBottles: 0,
                available: 0,
                checkout: 0,
                others: 0
            });

            // Actualizar filtros si se proporcionaron nuevos
            if (filters) {
                setCurrentFilters(filters);
            }
        } catch (err) {
            setError("Error fetching paginated roles");
            console.error("Error fetching paginated roles:", err);
        } finally {
            setLoading(false);
        }
    };




    const fetchRoles = async () => {
        setLoading(true);
        try {
            const data = await roleService.fetchRoles();
            setRoles(data);
            setError(null);
            return data;
        } catch (err: any) {
            setError("No se encontró información para los roles");
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const fetchPermissions = async () => {
        setLoading(true);
        try {
            const data = await roleService.fetchPermissions();
            setAvailablePermissions(data);
            setError(null);
            return data;
        } catch (err: any) {
            setError("No se encontró información para los permisos");
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const createRole = async (data: any) => {
        setLoading(true);
        try {
            await roleService.createRole(data);
            setSuccessMessage("Role created successfully");
            fetchRoles();
        } catch (err: any) {
            if (err.status && err.status === 409) {
                setError(err.response.data.message);
            }
            else if (err.status && err.status === 400) {
                setError(err.response.data.message[0]);
            }
            else {
                setError("Error creating role");
            }
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const updateRole = async (id: number, data: any) => {
        setLoading(true);
        try {
            await roleService.updateRole(id, data);
            setSuccessMessage("Role updated successfully");
            fetchRoles();
        } catch (err: any) {
            if (err.status && err.status === 409) {
                setError(err.response.data.message);
            }
            else if (err.status && err.status === 400) {
                setError(err.response.data.message[0]);
            }
            else {
                setError("Error updating role");
            }
            throw err;
        } finally {
            setLoading(false);
        }
    };

    // Función para limpiar mensajes
    const clearMessages = () => {
        setError(null);
        setSuccessMessage(null);
    };


    return (
        <RoleContext.Provider value={{ roles, loading, error, fetchRoles, clearMessages, successMessage, fetchPermissions, availablePermissions, createRole, updateRole, currentFilters, updateFilters, fetchPaginatedRoles, pagination }}>
            {children}
        </RoleContext.Provider>
    );
}

export function useRoles() {
    const context = useContext(RoleContext);
    if (!context) {
        throw new Error("useRole must be used within a RoleProvider");
    }
    return context;
}