import { Alert } from 'react-bootstrap';
import ProductGrid from '../components/products/ProductGrid';
import Loading from '../components/common/Loading';
import { useCart } from '../context/AppContext';
import { getProducts } from '../services/productService';
import useFetch from '../hooks/useFetch';

function Offers() {
    const { addToCart } = useCart();
    const { data, loading, error } = useFetch(getProducts, []);

    // ofertas = productos que tienen precio rebajado
    const offers = (data || []).filter(p => p.offerPrice);

    return (
        <section aria-labelledby="titulo-ofertas">
            <h2 id="titulo-ofertas" className="mb-2">Ofertas</h2>
            <p className="text-muted mb-3">Productos con precio rebajado por tiempo limitado.</p>
            {loading && <Loading />}
            {error && <Alert variant="danger">{error}</Alert>}
            {!loading && !error && <ProductGrid items={offers} onAdd={addToCart} />}
        </section>
    );
}

export default Offers;
