export interface Role {
    id: number;
    name: string;
    description?: string;
    isActive: boolean;
    permissions: Permission[];
    scope: RoleScope;
    createdAt: Date;
    updatedAt: Date;
}

export enum RoleScope {
    GLOBAL = "GLOBAL",
    STATION = "STATION",
    REGIONAL = "REGIONAL"
}

export interface Permission {
    id: number;
    description?: string;
    action: string;
    resource: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}



// Función para obtener el color del scope
export const getScopeColor = (scope: string) => {
    switch (scope) {
        case "GLOBAL":
            return "bg-red-100 text-red-800 border-red-200";
        case "REGIONAL":
            return "bg-blue-100 text-blue-800 border-blue-200";
        case "STATION":
            return "bg-green-100 text-green-800 border-green-200";
        default:
            return "bg-gray-100 text-gray-800 border-gray-200";
    }
};