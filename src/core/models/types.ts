export interface UserInfo {
  sub: number;
  email: string;
  name: string;
  statusSubscription?: string;
  client?: {
    method_payment: string,
    date_payment: string,
    validity_date: string,
    validity_time: string
  }
  roles: {
    id: number;
    name: string;
    permissions: { action: string; resource: string }[];
  }[];
  isSuperAdmin: boolean;
  byometric_key?: string | null; // Puede ser null si no hay clave biométrica
  clientId: number;
  iat: number;
  exp: number;
}

export interface WebAuthnSupportInfo {
  supported: boolean;
  secureContext: boolean;
  reason?: string;
  available: boolean;
  simulationMode: boolean;
  hasPlatformAuthenticator: boolean;
  isMobile: boolean; // Nueva propiedad para detectar dispositivos móviles
}

export type BiometricType = "device" | "fingerprint" | null;

export type RegistrationStatus = "idle" | "registering" | "success" | "error";