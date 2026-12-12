import { useEffect, useMemo, useState } from 'react';
import { Alert, Form } from 'react-bootstrap';
import { useCart } from '../context/AppContext';
import { getProducts } from '../services/productService';
import { getCategories } from '../services/categoryService';
import { getErrorMessage } from '../services/api';
import Filters from '../components/products/Filters';
import ProductGrid from '../components/products/ProductGrid';
import Loading from '../components/common/Loading';

export default function Products() {
    const { addToCart } = useCart();

    // estado con los datos que llegan del backend
    const [products, setProducts] = useState([]);
    const [categoryNames, setCategoryNames] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // estado de los filtros que maneja el usuario
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');

    // al montar la pagina se piden productos y categorias a la API (GET /api/products y /api/categories)
    useEffect(() => {
        Promise.all([getProducts(), getCategories()])
            .then(([productList, categoryList]) => {
                setProducts(productList);
                setCategoryNames(categoryList.map(c => c.name));
            })
            .catch(err => setError(getErrorMessage(err)))
            .finally(() => setLoading(false));
    }, []);

    // se filtra por categoria y por el texto del buscador; se recalcula solo si cambia alguno
    const list = useMemo(() => {
        return products.filter(p => {
            const sameCategory = filter === 'all' || p.category === filter;
            const matchesText = p.name.toLowerCase().includes(search.trim().toLowerCase());
            return sameCategory && matchesText;
        });
    }, [products, filter, search]);

    return (
        <section aria-labelledby="titulo-productos">
            <h2 id="titulo-productos" className="mb-2">Catálogo de productos</h2>
            <p className="text-muted mb-3">Café, té y accesorios para preparar en casa</p>

            <Form.Control
                type="search"
                className="mb-3"
                placeholder="Buscar producto por nombre..."
                aria-label="Buscar producto"
                autoComplete="off"
                value={search}
                onChange={e => setSearch(e.target.value)}
            />

            {loading && <Loading text="Cargando productos..." />}
            {error && <Alert variant="danger">{error}</Alert>}

            {!loading && !error && (
                <>
                    <Filters current={filter} onChange={setFilter} options={categoryNames} total={products.length} />
                    {list.length > 0 ? (
                        <ProductGrid items={list} onAdd={addToCart} />
                    ) : (
                        <Alert variant="light">No encontramos productos con ese nombre.</Alert>
                    )}
                </>
            )}
        </section>
    );
}
