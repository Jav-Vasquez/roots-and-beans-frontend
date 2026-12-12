import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Routes, Route } from 'react-router-dom';
import Login from './Login';
import * as authService from '../services/authService';
import { renderWithProviders, ANA, ADMIN } from '../testUtils';

jest.mock('../services/authService');

function renderLogin(route = '/login') {
    return renderWithProviders(
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<h1>Inicio</h1>} />
            <Route path="/admin" element={<h1>Panel admin</h1>} />
            <Route path="/checkout" element={<h1>Checkout</h1>} />
        </Routes>,
        route
    );
}

async function fillAndSend(email, password) {
    await userEvent.type(screen.getByLabelText('Correo'), email);
    await userEvent.type(screen.getByLabelText('Contraseña'), password);
    await userEvent.click(screen.getByRole('button', { name: /ingresar/i }));
}

describe('Componente Login', () => {
    it('valida los campos antes de llamar al backend', async () => {
        renderLogin();

        await fillAndSend('ana@hotmail.com', '123');

        expect(screen.getByText('Usa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com')).toBeInTheDocument();
        expect(screen.getByText('La contraseña tiene entre 6 y 20 caracteres')).toBeInTheDocument();
        expect(authService.login).not.toHaveBeenCalled();
    });

    it('si el backend responde 401 muestra su mensaje y no guarda token', async () => {
        // simulamos el error que devuelve axios cuando Spring responde 401
        authService.login.mockRejectedValue({ response: { status: 401, data: { message: 'Correo o contraseña incorrectos' } } });
        renderLogin();

        await fillAndSend('ana.rojas@gmail.com', 'claveMala');

        expect(await screen.findByText('Correo o contraseña incorrectos')).toBeInTheDocument();
        expect(authService.login).toHaveBeenCalledWith('ana.rojas@gmail.com', 'claveMala');
        expect(localStorage.getItem('rb_token')).toBeNull();
    });

    it('con datos correctos guarda el token y la sesión, y el cliente vuelve al inicio', async () => {
        authService.login.mockResolvedValue({ token: 'jwt-falso', user: ANA });
        renderLogin();

        await fillAndSend('ana.rojas@gmail.com', 'cliente123');

        expect(await screen.findByRole('heading', { name: 'Inicio' })).toBeInTheDocument();
        expect(localStorage.getItem('rb_token')).toBe('jwt-falso');
        expect(JSON.parse(localStorage.getItem('rb_session')).name).toBe('Ana');
    });

    it('el administrador entra directo al panel', async () => {
        authService.login.mockResolvedValue({ token: 'jwt-admin', user: ADMIN });
        renderLogin();

        await fillAndSend('admin@duoc.cl', 'admin123');

        expect(await screen.findByRole('heading', { name: 'Panel admin' })).toBeInTheDocument();
    });

    it('si viene redirigido desde una ruta protegida muestra el aviso y vuelve a esa ruta', async () => {
        authService.login.mockResolvedValue({ token: 'jwt-falso', user: ANA });
        renderLogin({ pathname: '/login', state: { from: '/checkout', message: 'Inicia sesión para continuar.' } });

        expect(screen.getByText('Inicia sesión para continuar.')).toBeInTheDocument();
        await fillAndSend('ana.rojas@gmail.com', 'cliente123');

        expect(await screen.findByRole('heading', { name: 'Checkout' })).toBeInTheDocument();
    });
});
