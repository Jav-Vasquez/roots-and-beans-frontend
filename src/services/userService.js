// src/services/userService.js
// todas estas rutas son solo para el administrador
import api from './api';

export async function getUsers() {
    const { data } = await api.get('/users');
    return data;
}

export async function getUser(id) {
    const { data } = await api.get(`/users/${id}`);
    return data;
}

// historial de compras de un usuario
export async function getUserOrders(id) {
    const { data } = await api.get(`/users/${id}/orders`);
    return data;
}

export async function createUser(user) {
    const { data } = await api.post('/users', user);
    return data;
}

export async function updateUser(id, user) {
    const { data } = await api.put(`/users/${id}`, user);
    return data;
}

export async function deleteUser(id) {
    await api.delete(`/users/${id}`);
}
