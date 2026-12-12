import { Spinner } from 'react-bootstrap';

// indicador que se muestra mientras llega la respuesta del backend
function Loading({ text = 'Cargando...' }) {
    return (
        <div className="d-flex align-items-center justify-content-center gap-2 py-5 text-muted" role="status">
            <Spinner animation="border" size="sm" />
            <span>{text}</span>
        </div>
    );
}

export default Loading;
