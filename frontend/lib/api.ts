import axios from 'axios';

const LOCAL_IP = '192.168.1.183'; // <-- Ovay ho IP locale-nao
const PORT = 3000;
export const API_BASE_URL = `http://${LOCAL_IP}:${PORT}/api`;

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

export interface Medecin {
  idmed: number;
  nom: string;
  daneais: string;
  photo: string | null;
}

export const getMedecins = async (search = ''): Promise<Medecin[]> => {
  const response = await api.get('/medecins', { params: search ? { search } : {} });
  return response.data;
};

export const getMedecinById = async (id: number): Promise<Medecin> => {
  const response = await api.get(`/medecins/${id}`);
  return response.data;
};

export const createMedecin = async (medecin: Omit<Medecin, 'idmed'>) => {
  const response = await api.post('/medecins', medecin);
  return response.data;
};

export const updateMedecin = async (id: number, medecin: Omit<Medecin, 'idmed'>) => {
  const response = await api.put(`/medecins/${id}`, medecin);
  return response.data;
};

export const deleteMedecin = async (id: number) => {
  const response = await api.delete(`/medecins/${id}`);
  return response.data;
};
