import { screen } from '@testing-library/react';
import { Routes, Route, useLocation } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import { getMe } from '../../services/authService';
import { loginAs, renderWithProviders, ANA, ADMIN } from '../../testUtils';

jest.mock('../../services/authService');

// pagina de login falsa que muestra lo que le llego en el state
function FakeLogin() {
    const location = useLocation();
    return (
        <h1>
            Login | {location.state?.from} | {location.state?.message}
        </h1>
    );
}

function renderAt(path) {
    return renderWithProviders(
        <Routes>
            <Route path="/login" element={<FakeLogin />} />
            <Route path="/sin-permiso" element={<h1>Sin permiso</h1>} />
            <Route element={<ProtectedRoute />}>
                <Route path="/mis-compras" element={<h1>Mis compras</h1>} />
            </Route>
            <Route
                path="/admin"
                element={
                    <ProtectedRoute role="admin">
                        <h1>Panel admin</h1>
                    </ProtectedRoute>
                }
            />
        </Routes>,
        path
    );
}

describe('Componente ProtectedRoute', () => {
    beforeEach(() => {
        getMe.mockReturnValue(new Promise(() => {}));
    });

    it('sin sesión redirige al login y guarda la ruta a la que se quería entrar', () => {
        renderAt('/admin');

        expect(screen.getByRole('heading')).toHaveTextContent('Login | /admin | Inicia sesión para continuar.');
        expect(screen.queryByText('Panel admin')).not.toBeInTheDocument();
    });

    it('si hay datos de sesión pero no hay token tampoco deja pasar', () => {
        localStorage.setItem('rb_session', JSON.stringify(ADMIN));
        renderAt('/admin');

        expect(screen.getByRole('heading')).toHaveTextContent(/^Login/);
    });

    it('un cliente que escribe /admin en la URL termina en "sin permiso"', () => {
        loginAs(ANA);
        renderAt('/admin');

        expect(screen.getByRole('heading', { name: 'Sin permiso' })).toBeInTheDocument();
    });

    it('el administrador sí ve el panel', () => {
        loginAs(ADMIN);
        renderAt('/admin');

        expect(screen.getByRole('heading', { name: 'Panel admin' })).toBeInTheDocument();
    });

    it('como ruta padre deja pasar a cualquier usuario con sesión', () => {
        loginAs(ANA);
        renderAt('/mis-compras');

        expect(screen.getByRole('heading', { name: 'Mis compras' })).toBeInTheDocument();
    });
});
