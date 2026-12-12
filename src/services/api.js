// src/services/api.js
// instancia de axios que usan todos los servicios para hablar con el backend en Spring Boot
import axios from 'axios';

export const TOKEN_KEY = 'rb_token';
export const SESSION_KEY = 'rb_session';

const api = axios.create({
    // se puede cambiar con la variable REACT_APP_API_URL en un archivo .env
    baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8080/api',
    headers: { 'Content-Type': 'application/json' },
    timeout: 10000
});

// antes de cada peticion se agrega el token del usuario (si inicio sesion)
api.interceptors.request.use(config => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// si el backend responde 401 el token vencio o no es valido: se cierra la sesion
api.interceptors.response.use(
    response => response,
    error => {
        if (error.response && error.response.status === 401 && localStorage.getItem(TOKEN_KEY)) {
            localStorage.removeItem(TOKEN_KEY);
            localStorage.removeItem(SESSION_KEY);
            window.dispatchEvent(new Event('rb:logout'));
        }
        return Promise.reject(error);
    }
);

// saca un mensaje entendible del error para mostrarlo en pantalla
export function getErrorMessage(error) {
    if (error && error.response && error.response.data && error.response.data.message) {
        return error.response.data.message;
    }
    if (error && error.request && !error.response) {
        return 'No pudimos conectar con el servidor. Revisa que el backend esté encendido.';
    }
    return 'Ocurrió un error inesperado, intenta de nuevo.';
}

// errores por campo que manda Spring cuando falla @Valid, por ejemplo { email: 'El correo es obligatorio' }
export function getFieldErrors(error) {
    return (error && error.response && error.response.data && error.response.data.errors) || {};
}

export default api;
