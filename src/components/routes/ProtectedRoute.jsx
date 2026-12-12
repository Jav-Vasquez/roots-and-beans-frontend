import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AppContext';

// protege rutas por sesion y por rol:
// - sin sesion manda al login (y guarda a donde queria ir para volver despues)
// - con sesion pero sin el rol pedido manda a la pagina "sin permiso"
function ProtectedRoute({ role, children }) {
    const { user } = useAuth();
    const location = useLocation();

    if (!user) {
        return <Navigate to="/login" replace state={{ from: location.pathname, message: 'Inicia sesión para continuar.' }} />;
    }

    if (role && user.role !== role) {
        return <Navigate to="/sin-permiso" replace />;
    }

    // sirve como ruta padre (Outlet) o envolviendo un componente
    return children ? children : <Outlet />;
}

export default ProtectedRoute;
