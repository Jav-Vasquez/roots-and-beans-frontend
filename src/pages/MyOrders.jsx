import { Link } from 'react-router-dom';
import { Table, Badge, Button, Alert } from 'react-bootstrap';
import Loading from '../components/common/Loading';
import { useAuth } from '../context/AppContext';
import { getMyOrders } from '../services/orderService';
import useFetch from '../hooks/useFetch';
import { formatPrice } from '../utils/helpers';

// historial de compras del cliente que inicio sesion (ruta protegida /mis-compras)
function MyOrders() {
    const { user } = useAuth();
    // GET /api/orders/mine: el backend sabe quien es el usuario por el token, no por un parametro
    const { data: orders, loading, error } = useFetch(getMyOrders, []);

    return (
        <>
            <h2 className="mb-1">Mis compras</h2>
            <p className="text-muted">
                {user.name} {user.lastName} | {user.email}
            </p>

            {loading && <Loading />}
            {error && <Alert variant="danger">{error}</Alert>}

            {!loading && !error && orders.length === 0 && (
                <Alert variant="light">
                    Todavía no tienes compras. <Link to="/productos">Ver productos</Link>
                </Alert>
            )}

            {!loading && !error && orders.length > 0 && (
                <Table responsive striped className="bg-white align-middle">
                    <thead>
                        <tr>
                            <th>Nro</th>
                            <th>Fecha</th>
                            <th>Productos</th>
                            <th>Total</th>
                            <th>Estado</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map(o => (
                            <tr key={o.id}>
                                <td>#{o.number}</td>
                                <td>{o.date}</td>
                                <td>{o.items.reduce((sum, item) => sum + item.quantity, 0)}</td>
                                <td>{formatPrice(o.total)}</td>
                                <td>
                                    <Badge bg={o.status === 'Pagada' ? 'success' : 'danger'}>{o.status}</Badge>
                                </td>
                                <td>
                                    <Button
                                        as={Link}
                                        to={o.status === 'Pagada' ? `/compra/exitosa/${o.id}` : `/compra/error/${o.id}`}
                                        size="sm"
                                        variant="outline-primary"
                                    >
                                        Ver boleta
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            )}
        </>
    );
}

export default MyOrders;
