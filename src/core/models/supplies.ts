export interface CreateSupplies {
    name: string;
    type: TypeSupplies;
    expiration_date: string;
}

export interface UpdateSupplies {
    name?: string;
    type?: TypeSupplies;
    expiration_date?: string;
}

export enum TypeSupplies {
    GARNISHES = 'GARNISHES',
    MIXERS = 'MIXERS',
    GLASSWARE = 'GLASSWARE',
    TOOLS = 'TOOLS',
    ICE = 'ICE',
    STRAWS = 'STRAWS',
    NAPKINS = 'NAPKINS',
    COASTERS = 'COASTERS',
    OTHERS = 'OTHERS'
}

export interface FilterSupplies {
    id?: number;
    id_user?: number;
    name?: string;
    type?: TypeSupplies;
    expiration_date_from?: string;
    expiration_date_to?: string;
    activatePaginated?: boolean;
    search?: string;
}

export interface PaginateSuppliesQuery extends FilterSupplies {
    page?: number;
    limit?: number;
}

export const TypeSuppliesOptions: Record<string, string> = {
    [TypeSupplies.GARNISHES]: 'Garnishes',
    [TypeSupplies.MIXERS]: 'Mixers',
    [TypeSupplies.GLASSWARE]: 'Glassware',
    [TypeSupplies.TOOLS]: 'Tools',
    [TypeSupplies.ICE]: 'Ice',
    [TypeSupplies.STRAWS]: 'Straws',
    [TypeSupplies.NAPKINS]: 'Napkins',
    [TypeSupplies.COASTERS]: 'Coasters',
    [TypeSupplies.OTHERS]: 'Others'
};