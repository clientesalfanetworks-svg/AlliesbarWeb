
export interface CreateConfiguration {
    beverage_tax: string;
    stock: number;
    name_label: string;
    message_sale: string;
}

export interface Configuration extends CreateConfiguration {
    id?: number;
}

export interface UpdateConfiguration {
    beverage_tax?: string;
    stock?: number;
    name_label?: string;
    message_sale?: string;
    id?: number;
}