export interface Bottle {
  id: number;
  name: string;
  type: string;
  category: string;
  brand: string;
  color: string;
  milliliters: number;
  height: number;
  countryOfOrigin: string;
  manufacture: string;
  barcode: string;
  QRCode: string;
  productionDate: string;
  photo: string;
  cost: number;
  container: string;
  retailPrice: number;
  id_user: number;
  global_id: number;
  status?: string;
}

export interface BottleLabel {
  id: number;
  QR: string;
  id_bottle: number;
  category?: string;
  name?: string;
  brand?: string;
  bottle: Bottle;
}