import api, { getErrorMessage, getFieldErrors, TOKEN_KEY, SESSION_KEY } from './api';

// en vez de salir a internet se cambia el "adapter" de axios por una funcion que responde lo que queremos
const originalAdapter = api.defaults.adapter;
afterAll(() => {
    api.defaults.adapter = originalAdapter;
});

describe('Instancia de axios (api.js)', () => {
    it('apunta al backend de Spring Boot en /api', () => {
        expect(api.defaults.baseURL).toBe('http://localhost:8080/api');
    });

    it('el interceptor agrega el token guardado en el header Authorization', async () => {
        localStorage.setItem(TOKEN_KEY, 'abc123');
        api.defaults.adapter = jest.fn(config => Promise.resolve({ data: 'ok', status: 200, statusText: 'OK', headers: {}, config }));

        await api.get('/products');

        const config = api.defaults.adapter.mock.calls[0][0];
        expect(config.headers.Authorization).toBe('Bearer abc123');
    });

    it('sin sesión la petición sale sin Authorization', async () => {
        api.defaults.adapter = jest.fn(config => Promise.resolve({ data: 'ok', status: 200, statusText: 'OK', headers: {}, config }));

        await api.get('/products');

        expect(api.defaults.adapter.mock.calls[0][0].headers.Authorization).toBeUndefined();
    });

    it('si el backend responde 401 borra la sesión y avisa con el evento rb:logout', async () => {
        localStorage.setItem(TOKEN_KEY, 'vencido');
        localStorage.setItem(SESSION_KEY, '{"name":"Ana"}');
        const listener = jest.fn();
        window.addEventListener('rb:logout', listener);
        api.defaults.adapter = jest.fn(config => Promise.reject({ config, response: { status: 401, data: { message: 'Debes iniciar sesión' } } }));

        await expect(api.get('/orders/mine')).rejects.toEqual(expect.objectContaining({ response: expect.anything() }));

        expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
        expect(localStorage.getItem(SESSION_KEY)).toBeNull();
        expect(listener).toHaveBeenCalledTimes(1);
        window.removeEventListener('rb:logout', listener);
    });
});

describe('Mensajes de error (api.js)', () => {
    it('getErrorMessage usa el mensaje del backend, el de conexión o uno genérico', () => {
        expect(getErrorMessage({ response: { data: { message: 'Producto no encontrado' } } })).toBe('Producto no encontrado');
        expect(getErrorMessage({ request: {} })).toMatch(/no pudimos conectar/i);
        expect(getErrorMessage(new Error('x'))).toBe('Ocurrió un error inesperado, intenta de nuevo.');
    });

    it('getFieldErrors devuelve los errores por campo de @Valid o un objeto vacío', () => {
        const error = { response: { status: 400, data: { message: 'Revisa los datos', errors: { price: 'El precio debe ser mayor a 0' } } } };
        expect(getFieldErrors(error)).toEqual({ price: 'El precio debe ser mayor a 0' });
        expect(getFieldErrors({ request: {} })).toEqual({});
    });
});
