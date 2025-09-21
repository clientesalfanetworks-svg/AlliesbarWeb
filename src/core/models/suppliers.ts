export interface CreateSupplier {
    name: string,
    person_contact: string,
    phone: string,
    email: string,
    address: string,
    city: string,
    country: string,
    rfc_nif: string,
}

export interface Supplier extends CreateSupplier {
    id: number,
    status: 'active' | 'inactive',
    created_at: string,
    updated_at: string,
}

export interface UpdateSupplier {
    name?: string,
    person_contact?: string,
    phone?: string,
    email?: string,
    address?: string,
    city?: string,
    country?: string,
    rfc_nif?: string,
}

export interface FilterSupplier {
    name?: string;
    person_contact?: string;
    cyty?: string;
    country?: string;
    search?: string;
    activatePaginated?: boolean;
}

export interface PaginateSuppliersQuery extends FilterSupplier {
    page?: number;
    limit?: number;
}