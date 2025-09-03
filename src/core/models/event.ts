export enum StatusEvent {
  OPEN = 'OPEN',
  CLOSED = 'CLOSED',
}

/**
 * Interfaz completa para Event que incluye todas las propiedades
 */
export interface Event {
  id: number;
  id_user: number;
  type: string;
  number_people: number;
  location: string;
  date: string;
  time: string;
  status: StatusEvent;
  created_at?: string;
  updated_at?: string;
}

/**
 * Interfaz para crear un evento (CreateEventDto equivalente)
 */
export interface CreateEvent {
  type: string;
  number_people: number;
  location: string;
  date: string;
  time: string;
  status: StatusEvent;
  id_user?: number; // Opcional, puede ser asignado automáticamente
}

/**
 * Interfaz para actualizar un evento - todos los campos son opcionales
 */
export interface UpdateEvent {
  type?: string;
  number_people?: number;
  location?: string;
  date?: string;
  time?: string;
  status?: StatusEvent;
  id_user?: number;
}

/**
 * Interfaz para filtrar eventos
 */
export interface FilterEvent {
  id?: number;
  id_user?: number;
  type?: string;
  number_people?: number;
  location?: string;
  dateFrom?: string;
  dateTo?: string;
  time?: string;
  status?: StatusEvent;
  search?: string;
  activatePaginated?: boolean;
}

/**
 * Interfaz para paginación de eventos
 */
export interface PaginatedEventQuery extends FilterEvent {
  page?: number;
  limit?: number;
}