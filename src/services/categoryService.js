// src/services/categoryService.js
import api from './api';

export async function getCategories() {
    const { data } = await api.get('/categories');
    return data;
}

export async function getCategory(id) {
    const { data } = await api.get(`/categories/${id}`);
    return data;
}

export async function createCategory(category) {
    const { data } = await api.post('/categories', category);
    return data;
}

export async function updateCategory(id, category) {
    const { data } = await api.put(`/categories/${id}`, category);
    return data;
}

// el backend responde 409 si la categoria todavia tiene productos
export async function deleteCategory(id) {
    await api.delete(`/categories/${id}`);
}
