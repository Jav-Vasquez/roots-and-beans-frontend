// src/services/productService.js
import api from './api';

// GET /api/products (opcionalmente filtrado por categoria)
export async function getProducts(categoryId) {
    const { data } = await api.get('/products', { params: categoryId ? { categoryId } : {} });
    return data;
}

export async function getProduct(id) {
    const { data } = await api.get(`/products/${id}`);
    return data;
}

// productos con stock igual o menor al stock critico (solo admin)
export async function getCriticalProducts() {
    const { data } = await api.get('/products/critical');
    return data;
}

export async function createProduct(product) {
    const { data } = await api.post('/products', product);
    return data;
}

export async function updateProduct(id, product) {
    const { data } = await api.put(`/products/${id}`, product);
    return data;
}

export async function deleteProduct(id) {
    await api.delete(`/products/${id}`);
}
