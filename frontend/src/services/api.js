// frontend/src/services/api.js
import { io } from 'socket.io-client';

export const API_BASE_URL = 'http://localhost:5000/api';
export const socket = io('http://localhost:5000');

export async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Terjadi kesalahan pada server');
  }
  return data;
}