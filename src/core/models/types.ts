export interface UserInfo {
  sub: number;
  email: string;
  name: string;
  role: string;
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
}

export type BiometricType = "device" | "fingerprint" | null;

export type RegistrationStatus = "idle" | "registering" | "success" | "error";