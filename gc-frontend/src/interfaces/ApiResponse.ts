export interface ApiResponse<T> {
  success: boolean;
  data: T[];
  meta: Meta;
}

export interface ApiSingleResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface Meta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
}

// export interface Links {
//     first: string;
//     last: string;
//     prev: string | null;
//     next: string | null;
// }

export interface Meta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
}

// interfaces/ApiResponse.ts
export interface CampaniasFilterParams {
  search?: string;
  estado?: string;
  per_page: number;
  page: number;
  sort?: string;
  order?: "asc" | "desc";
}

export interface ContactosFilterParams {
  estado?: string | null;
  term?: string | null;
  orden?: string | null;
  direccion?: "asc" | "desc" | null;
  per_page?: number | null;
  page?: number | null;
}

//palntillas
export interface PlantillasFilterParams {
  estado?: string;
  term?: string;
  orden?: string;
  orden_por?: string;
  per_page?: number;
  page?: number;
}

//segmentos
export interface SegmentosFilterParams {
  search?: string;
  estado?: string;
  per_page?: number;
  page?: number;
}

//lista grupos contactos
export interface ListasContactosFilterParams {
  estado?: string;
  term?: string;
  per_page?: number;
  page?: number;
}
