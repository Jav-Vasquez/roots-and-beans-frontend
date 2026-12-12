import { Link } from 'react-router-dom';
import { Button } from 'react-bootstrap';

// se muestra cuando alguien con sesion intenta entrar a una ruta de otro rol (por ejemplo un cliente a /admin)
function Forbidden() {
    return (
        <section className="text-center py-5">
            <h1 className="display-5">403</h1>
            <h2 className="h4">No tienes permiso para ver esta página</h2>
            <p className="text-muted">Esta sección es solo para administradores de la tienda.</p>
            <Button as={Link} to="/" variant="verde">
                Volver al inicio
            </Button>
        </section>
    );
}

export default Forbidden;
