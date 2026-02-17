import { Calle, Casa } from './directorio.types';

const API_BASE = 'http://localhost:3000/api';

function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('residencial_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function fetchCalles(): Promise<Calle[]> {
  const response = await fetch(`${API_BASE}/calles`, {
    headers: getAuthHeaders(),
  });
  if (!response.ok) {
    throw new Error(`Error ${response.status}: No se pudieron cargar las calles`);
  }
  return response.json();
}

export async function fetchCasasByCalle(calleId: string): Promise<Casa[]> {
  const response = await fetch(`${API_BASE}/casas?calleId=${calleId}`, {
    headers: getAuthHeaders(),
  });
  if (!response.ok) {
    throw new Error(`Error ${response.status}: No se pudieron cargar las casas`);
  }
  return response.json();
}
