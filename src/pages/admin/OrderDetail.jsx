import { useParams, Link } from 'react-router-dom';
import { Card, Badge, Button, Alert } from 'react-bootstrap';
import OrderInfo from '../../components/orders/OrderInfo';
import Loading from '../../components/common/Loading';
import { getOrder } from '../../services/orderService';
import useFetch from '../../hooks/useFetch';

// "mostrar boleta" del panel de administrador
function OrderDetail() {
    const { id } = useParams();
    const { data: order, loading, error } = useFetch(() => getOrder(id), [id]);

    if (loading) return <Loading />;
    if (error || !order) {
        return <Alert variant="danger">{error || 'No se encontró la orden.'}</Alert>;
    }

    return (
        <Card className="shadow-sm">
            <Card.Body>
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <h2 className="h4 mb-0">Boleta nro #{order.number}</h2>
                    <div>
                        <span className="text-muted me-2">{order.date}</span>
                        <Badge bg={order.status === 'Pagada' ? 'success' : 'danger'}>{order.status}</Badge>
                    </div>
                </div>

                <OrderInfo order={order} />

                <div className="d-flex gap-2 mt-3 no-print">
                    <Button variant="danger" onClick={() => window.print()}>
                        Imprimir boleta
                    </Button>
                    <Button as={Link} to="/admin/ordenes" variant="outline-secondary">
                        Volver a órdenes
                    </Button>
                </div>
            </Card.Body>
        </Card>
    );
}

export default OrderDetail;
