import api from "./config/apiConfig";

export interface PaginationParams {
  page?: number;
  limit?: number;
  activatePaginated?: boolean;
  [key: string]: any; // Para filtros adicionales
}

export interface PaginatedResponse<T> {
  pagination: {
    totalItems: number;
    itemsPerPage: number;
    currentPage: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
  items: T[];
  nextPages: number[];
}

class PaginationService {
  async fetchPaginatedData<T>(
    endpoint: string, 
    params: PaginationParams
  ): Promise<PaginatedResponse<T>> {
    try {
      // Configurar los parámetros de consulta para la paginación y filtros
      const queryParams = new URLSearchParams();
      
      // Añadir parámetros básicos de paginación
      if (params.page) queryParams.append('page', params.page.toString());
      if (params.limit) queryParams.append('limit', params.limit.toString());
      if (params.activatePaginated !== undefined) 
        queryParams.append('activatePaginated', params.activatePaginated.toString());
      
      // Añadir todos los demás filtros (excepto los que ya hemos procesado)
      Object.keys(params).forEach(key => {
        if (!['page', 'limit', 'activatePaginated'].includes(key) && params[key] !== undefined && params[key] !== null) {
          queryParams.append(key, params[key].toString());
        }
      });

      // Realizar la solicitud con los parámetros de consulta
      const url = `${endpoint}?${queryParams.toString()}`;
      const response = await api.get(url);
      
      return response.data as PaginatedResponse<T>;
    } catch (error) {
      console.error(`Error fetching paginated data from ${endpoint}:`, error);
      throw error;
    }
  }
}

export const paginationService = new PaginationService();