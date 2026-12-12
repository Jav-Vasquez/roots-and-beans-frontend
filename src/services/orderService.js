// src/services/orderService.js
import api from './api';

// si la compra supera este monto el banco simulado la rechaza (la regla real esta en el backend)
export const PAYMENT_LIMIT = 100000;

// todas las ordenes (solo admin)
export async function getOrders() {
    const { data } = await api.get('/orders');
    return data;
}

// compras del usuario que inicio sesion
export async function getMyOrders() {
    const { data } = await api.get('/orders/mine');
    return data;
}

export async function getOrder(id) {
    const { data } = await api.get(`/orders/${id}`);
    return data;
}

// se mandan solo el id y la cantidad: el precio y el total los calcula el backend
export async function createOrder(customer, cart) {
    const items = cart.map(item => ({ productId: item.id, quantity: item.quantity }));
    const { data } = await api.post('/orders', { customer, items });
    return data;
}
