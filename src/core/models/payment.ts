export interface PaymentConfirmation {
  success: boolean;
  status: string;
  client_id: number;
  license: string;
  validity_date: string;
  plan_type: string;
  message: string;
}

export interface NewClientDataDto {
  name: string;
  email: string;
  country_code: string;
  whatsapp: string;
  address: string;
  city: string;
}

export interface CreatePaymentDto {
  client_id?: number;
  new_client?: NewClientDataDto;
  plan_type: 'monthly' | 'yearly';
}