export interface Permission {
    id?: string;
    description?: string;
    resource: string;
    action: string;
}