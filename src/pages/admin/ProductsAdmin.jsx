import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Table, Button, Badge, Alert } from 'react-bootstrap';
import Loading from '../../components/common/Loading';
import { getProducts, deleteProduct } from '../../services/productService';
import { getErrorMessage } from '../../services/api';
import { formatPrice } from '../../utils/helpers';

function ProductsAdmin() {
    const location = useLocation();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    // mensaje que deja el formulario al guardar ("Producto creado")
    const [message, setMessage] = useState(location.state?.message || '');

    // READ: GET /api/products al entrar a la pagina
    useEffect(() => {
        getProducts()
            .then(setProducts)
            .catch(err => setError(getErrorMessage(err)))
            .finally(() => setLoading(false));
    }, []);

    // DELETE: DELETE /api/products/:id y se saca de la tabla sin recargar
    const remove = async product => {
        if (!window.confirm(`¿Seguro que quieres eliminar ${product.name}?`)) return;
        try {
            await deleteProduct(product.id);
            setProducts(prev => prev.filter(p => p.id !== product.id));
            setMessage(`${product.name} fue eliminado`);
            setError('');
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    return (
        <>
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <h2 className="h3 mb-0">Productos</h2>
                <div className="d-flex flex-wrap gap-2">
                    <Button as={Link} to="/admin/productos/nuevo" variant="verde" size="sm">
                        Nuevo producto
                    </Button>
                    <Button as={Link} to="/admin/productos/criticos" variant="outline-danger" size="sm">
                        Productos críticos
                    </Button>
                    <Button as={Link} to="/admin/reportes" variant="outline-secondary" size="sm">
                        Reportes
                    </Button>
                </div>
            </div>

            {message && (
                <Alert variant="success" dismissible onClose={() => setMessage('')}>
                    {message}
                </Alert>
            )}
            {error && <Alert variant="danger">{error}</Alert>}
            {loading && <Loading />}

            {!loading && (
                <Table responsive striped className="bg-white align-middle">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Imagen</th>
                            <th>Nombre</th>
                            <th>Categoría</th>
                            <th>Precio</th>
                            <th>Stock</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map(p => (
                            <tr key={p.id}>
                                <td>{p.id}</td>
                                <td>
                                    <img src={p.imageUrl} alt={p.name} className="cart-img" />
                                </td>
                                <td>{p.name}</td>
                                <td>{p.category}</td>
                                <td>
                                    {formatPrice(p.price)}
                                    {p.offerPrice && <div className="small text-danger">Oferta: {formatPrice(p.offerPrice)}</div>}
                                </td>
                                <td>
                                    {p.stock}{' '}
                                    {p.stock <= p.criticalStock && (
                                        <Badge bg="danger" className="ms-1">
                                            Crítico
                                        </Badge>
                                    )}
                                </td>
                                <td className="text-nowrap">
                                    <Button as={Link} to={`/admin/productos/${p.id}`} size="sm" variant="outline-secondary" className="me-1">
                                        Ver
                                    </Button>
                                    <Button as={Link} to={`/admin/productos/${p.id}/editar`} size="sm" variant="outline-primary" className="me-1">
                                        Editar
                                    </Button>
                                    <Button size="sm" variant="outline-danger" onClick={() => remove(p)}>
                                        Eliminar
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

export default ProductsAdmin;
