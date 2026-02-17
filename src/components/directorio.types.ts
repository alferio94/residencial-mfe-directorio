export interface Calle {
  id: string;
  nombre: string;
  descripcion?: string;
  casas_count?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Residente {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  rol: string;
}

export interface Casa {
  id: string;
  numero: string;
  calle_id: string;
  esta_al_dia: boolean;
  usuarios?: Residente[];
}

export interface DirectorioState {
  calles: Calle[];
  selectedCalleId: string | null;
  casas: Casa[];
  search: string;
  loadingCalles: boolean;
  loadingCasas: boolean;
  error: string | null;
}
