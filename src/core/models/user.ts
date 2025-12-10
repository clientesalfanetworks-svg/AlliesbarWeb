export enum Status {
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
}

// Modelo para crear un usuario
export interface CreateUserDto {
  name: string;
  lastName: string;
  email: string;
  post: string;
  status: Status;
  employe_number: string;
  whatsapp: string;
  byometric_key?: string;
  address?: string;
  blood_type?: string;
  emergency_number?: string;
  id_roles: number[];
  password: string;
  client_id: number;
}

// Modelo para actualizar un usuario
export interface UpdateUserDto {
  name?: string;
  lastName?: string;
  email?: string;
  post?: string;
  status?: Status;
  employe_number?: string;
  whatsapp?: string;
  byometric_key?: string;
  address?: string;
  blood_type?: string;
  emergency_number?: string;
  id_roles?: number[];
  password?: string;
  webAuthnCredential?: {
    publicKey: string;
    counter: number;
    authenticatorType: string;
    deviceName?: string;
  };
}

// Modelo de usuario recibido del servidor
export interface User {
  id: number;
  name: string;
  lastName: string;
  email: string;
  post: string;
  status: Status;
  employe_number: string;
  whatsapp: string;
  byometric_key: string | null;
  address: string | null;
  client_id: number;
  blood_type: string | null;
  emergency_number: string | null;
  role?: string; // Asumiendo que el rol es un string
  id_type_user: number;
  createdAt?: Date;
  updatedAt?: Date;
  client?: {
    method_payment: string,
    date_payment: string,
    validity_date: string,
    validity_time: string
  }
  userRoles: {
    role: {
      id: number;
      name: string;
    }
  }[];
}

export interface WebAuthnCredential {
  id: string;
  rawId?: ArrayBuffer | string;
  response: {
    attestationObject?: string;
    clientDataJSON?: string;
    authenticatorData?: string;
    signature?: string;
    userHandle?: string;
    publicKey?: string;
    [key: string]: any; // Para cualquier otra propiedad que pueda tener
  };
  authenticatorAttachment?: 'platform' | 'cross-platform';
  type?: string;
  clientExtensionResults?: any;

  // Nuevas propiedades necesarias
  isDiscoverable?: boolean;    // Indica si la credencial es "discoverable" (resident key)
  deviceType?: string;         // Tipo de dispositivo (móvil, desktop, etc.)

  // Propiedades adicionales útiles
  counter?: number;            // Contador de uso para la credencial
  deviceInfo?: {               // Información detallada del dispositivo
    isMobile?: boolean;
    hasPlatformAuthenticator?: boolean;
    deviceType?: string;
    userAgent?: string;
    [key: string]: any;
  };
}

// Definir tipos de roles
export enum UserRole {
  USER = 'USER',
  SUPER_ADMIN = "SUPER_ADMIN",
  UNIVERSAL_SUPER_ADMIN = "UNIVERSAL_SUPER_ADMIN",
}