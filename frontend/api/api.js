import axios from 'axios';
import { API_BASE_URL } from '../config';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Récupère la liste des médecins, avec un filtre de recherche optionnel
export const getMedecins = async (search = '') => {
  const response = await api.get('/medecins', {
    params: search ? { search } : {},
  });
  return response.data;
};

// Récupère un médecin par son id
export const getMedecinById = async (id) => {
  const response = await api.get(`/medecins/${id}`);
  return response.data;
};

// Crée un nouveau médecin
export const createMedecin = async (medecin) => {
  const response = await api.post('/medecins', medecin);
  return response.data;
};

// Met à jour un médecin existant
export const updateMedecin = async (id, medecin) => {
  const response = await api.put(`/medecins/${id}`, medecin);
  return response.data;
};

// Supprime un médecin
export const deleteMedecin = async (id) => {
  const response = await api.delete(`/medecins/${id}`);
  return response.data;
};

export default api;
