import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppProvider, useAuth } from './AppContext';
import * as authService from '../services/authService';
import { loginAs, ANA } from '../testUtils';

jest.mock('../services/authService');

// componente minimo para ver y usar el contexto desde la prueba
function SessionInfo() {
    const { user, login, logout } = useAuth();
    return (
        <div>
            <p>{user ? `Hola ${user.name}` : 'Sin sesión'}</p>
            <button onClick={() => login('ana.rojas@gmail.com', 'cliente123')}>Entrar</button>
            <button onClick={logout}>Salir</button>
        </div>
    );
}

const renderContext = () =>
    render(
        <AppProvider>
            <SessionInfo />
        </AppProvider>
    );

describe('Contexto de sesión (AppContext)', () => {
    beforeEach(() => {
        authService.getMe.mockResolvedValue(ANA);
    });

    it('login guarda el token y la sesión, y logout borra ambos', async () => {
        authService.login.mockResolvedValue({ token: 'jwt-123', user: ANA });
        renderContext();
        expect(screen.getByText('Sin sesión')).toBeInTheDocument();

        await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
        expect(await screen.findByText('Hola Ana')).toBeInTheDocument();
        expect(localStorage.getItem('rb_token')).toBe('jwt-123');

        await userEvent.click(screen.getByRole('button', { name: 'Salir' }));
        expect(screen.getByText('Sin sesión')).toBeInTheDocument();
        expect(localStorage.getItem('rb_token')).toBeNull();
        expect(localStorage.getItem('rb_session')).toBeNull();
    });

    it('cuando api.js avisa que el token venció (evento rb:logout) se cierra la sesión', async () => {
        loginAs(ANA);
        renderContext();
        expect(await screen.findByText('Hola Ana')).toBeInTheDocument();

        act(() => {
            window.dispatchEvent(new Event('rb:logout'));
        });

        expect(screen.getByText('Sin sesión')).toBeInTheDocument();
    });
});
