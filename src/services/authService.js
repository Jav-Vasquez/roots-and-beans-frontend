// src/services/authService.js
import api from './api';

// devuelve { token, user }
export async function login(email, password) {
    const { data } = await api.post('/auth/login', { email: email.trim(), password });
    return data;
}

// crea una cuenta de cliente y devuelve { token, user }
export async function register(user) {
    const { data } = await api.post('/auth/register', user);
    return data;
}

// datos del usuario dueño del token guardado
export async function getMe() {
    const { data } = await api.get('/auth/me');
    return data;
}
