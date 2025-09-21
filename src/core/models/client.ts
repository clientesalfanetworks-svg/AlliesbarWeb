export interface CreateClientDTO {
    name: string,
    email: string,
    country_code: string,
    whatsapp: string,
    address: string,
    logo: string,
    username: string,
    password: string,
    city: string,
    validity_date: string,
    validity_time: string,
    method_payment: string,
    date_payment: string
}

export interface UpdateClient {
    name?: string,
    email?: string,
    country_code?: string,
    whatsapp?: string,
    address?: string,
    logo?: string,
    username?: string,
    password?: string,
    city?: string,
    validity_date?: string,
    validity_time?: string,
    method_payment?: string,
    date_payment?: string,
    statusClient?: string,

}

export interface FilterClientDTO {
  name?: string;
  email?: string;
  city?: string;
  status?: string;
  search?: string;
  activatePaginated?: boolean;
}
