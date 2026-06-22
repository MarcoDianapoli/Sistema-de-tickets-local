/**
 * REST API Service Layer
 * Centralizes all HTTP requests to the Node.js backend.
 * Uses native fetch API for asynchronous data fetching.
 */
export const BASE_URL = 'http://localhost:4000/api';

export const fetchTickets = async () => {
  const res = await fetch(`${BASE_URL}/tickets`);
  if (!res.ok) throw new Error('Error fetching tickets');
  return res.json();
};

export const fetchTicket = async (id: number) => {
  const res = await fetch(`${BASE_URL}/tickets/${id}`);
  if (!res.ok) throw new Error('Error fetching ticket');
  return res.json();
};

export const createTicket = async (data: any) => {
  const res = await fetch(`${BASE_URL}/tickets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Error creating ticket');
  return res.json();
};

export const takeTicket = async (id: number, data: any) => {
  const res = await fetch(`${BASE_URL}/tickets/${id}/take`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Error taking ticket');
  return res.json();
};

export const updateProgress = async (id: number, data: any) => {
  const res = await fetch(`${BASE_URL}/tickets/${id}/progress`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Error updating progress');
  return res.json();
};

export const assignPriority = async (id: number, data: any) => {
  const res = await fetch(`${BASE_URL}/tickets/${id}/priority`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Error assigning priority');
  return res.json();
};

export const closeTicket = async (id: number, data: any) => {
  const res = await fetch(`${BASE_URL}/tickets/${id}/close`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message);
  }
  return res.json();
};

export const addComment = async (id: number, data: any) => {
  const res = await fetch(`${BASE_URL}/tickets/${id}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Error adding comment');
  return res.json();
};

export const fetchStats = async (tecnico?: string, startDate?: string, endDate?: string) => {
  const params = new URLSearchParams();
  if (tecnico && tecnico !== 'All') params.append('tecnico', tecnico);
  if (startDate) params.append('startDate', startDate);
  if (endDate) params.append('endDate', endDate);
  
  const url = `${BASE_URL}/stats${params.toString() ? '?' + params.toString() : ''}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Error fetching stats');
  return res.json();
};

export const fetchUsers = async () => {
  const res = await fetch(`${BASE_URL}/users`);
  if (!res.ok) throw new Error('Error fetching users');
  return res.json();
};

export const createUser = async (data: any) => {
  const res = await fetch(`${BASE_URL}/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message);
  }
  return res.json();
};

export const updateUser = async (id: number, data: any) => {
  const res = await fetch(`${BASE_URL}/users/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message);
  }
  return res.json();
};

export const deleteUser = async (id: number) => {
  const res = await fetch(`${BASE_URL}/users/${id}`, {
    method: 'DELETE'
  });
  if (!res.ok) throw new Error('Error deleting user');
  return res.json();
};

// CATEGORIES API

export const fetchCategorias = async () => {
  const res = await fetch(`${BASE_URL}/categorias`);
  if (!res.ok) throw new Error('Error fetching categorias');
  return res.json();
};

export const createCategoria = async (data: any) => {
  const res = await fetch(`${BASE_URL}/categorias`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message);
  }
  return res.json();
};

export const updateCategoria = async (id: number, data: any) => {
  const res = await fetch(`${BASE_URL}/categorias/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Error updating categoria');
  return res.json();
};

export const deleteCategoria = async (id: number) => {
  const res = await fetch(`${BASE_URL}/categorias/${id}`, {
    method: 'DELETE'
  });
  if (!res.ok) throw new Error('Error deleting categoria');
  return res.json();
};

// PRIORIDADES API

export const fetchPrioridades = async () => {
  const res = await fetch(`${BASE_URL}/prioridades`);
  if (!res.ok) throw new Error('Error fetching prioridades');
  return res.json();
};

export const createPrioridad = async (data: any) => {
  const res = await fetch(`${BASE_URL}/prioridades`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message);
  }
  return res.json();
};

export const updatePrioridad = async (id: number, data: any) => {
  const res = await fetch(`${BASE_URL}/prioridades/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Error updating prioridad');
  return res.json();
};

export const deletePrioridad = async (id: number) => {
  const res = await fetch(`${BASE_URL}/prioridades/${id}`, {
    method: 'DELETE'
  });
  if (!res.ok) throw new Error('Error deleting priority');
  return res.json();
};
// Trigger Vite HMR
