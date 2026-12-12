import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, Row, Col, Form, Button, Alert, Spinner } from 'react-bootstrap';
import Loading from '../../components/common/Loading';
import { createProduct, updateProduct, getProduct } from '../../services/productService';
import { getCategories } from '../../services/categoryService';
import { getErrorMessage, getFieldErrors } from '../../services/api';
import { validateProduct, hasErrors } from '../../utils/validators';

const IMAGES = [
    '/img/cafe-etiopia.jpg',
    '/img/cafe-huila.jpg',
    '/img/cafe-peru.jpg',
    '/img/te-sencha.jpg',
    '/img/te-chai.jpg',
    '/img/prensa-francesa.jpg',
    '/img/kit-pour-over.jpg',
    '/img/termo.jpg',
    '/img/logo.png'
];

const emptyProduct = {
    name: '',
    categoryId: '',
    price: '',
    offerPrice: '',
    stock: '',
    criticalStock: '',
    imageUrl: IMAGES[0],
    description: ''
};

// el mismo formulario sirve para crear (/nuevo) y editar (/:id/editar)
function ProductForm() {
    const { id } = useParams();
    const navigate = useNavigate();
    const editing = Boolean(id);

    const [form, setForm] = useState(emptyProduct);
    const [categories, setCategories] = useState([]);
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // se cargan las categorias y, si estamos editando, el producto
    useEffect(() => {
        const requests = [getCategories(), editing ? getProduct(id) : Promise.resolve(null)];
        Promise.all(requests)
            .then(([categoryList, product]) => {
                setCategories(categoryList);
                if (product) {
                    setForm({
                        name: product.name,
                        categoryId: String(product.categoryId),
                        price: String(product.price),
                        offerPrice: product.offerPrice ? String(product.offerPrice) : '',
                        stock: String(product.stock),
                        criticalStock: String(product.criticalStock),
                        imageUrl: product.imageUrl || IMAGES[0],
                        description: product.description || ''
                    });
                }
            })
            .catch(err => setServerError(getErrorMessage(err)))
            .finally(() => setLoading(false));
    }, [id, editing]);

    const onChange = e => {
        setForm({ ...form, [e.target.name]: e.target.value });
        if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
    };

    const onSubmit = async e => {
        e.preventDefault();
        const errs = validateProduct(form);
        setErrors(errs);
        setServerError('');
        if (hasErrors(errs)) return;

        // los inputs entregan texto, el backend espera numeros
        const data = {
            name: form.name.trim(),
            description: form.description.trim(),
            categoryId: Number(form.categoryId),
            price: Number(form.price),
            offerPrice: form.offerPrice === '' ? null : Number(form.offerPrice),
            stock: Number(form.stock),
            criticalStock: Number(form.criticalStock),
            imageUrl: form.imageUrl
        };

        setSaving(true);
        try {
            if (editing) {
                await updateProduct(id, data); // PUT /api/products/:id
            } else {
                await createProduct(data); // POST /api/products
            }
            navigate('/admin/productos', { state: { message: editing ? 'Producto actualizado' : 'Producto creado' } });
        } catch (err) {
            setErrors(getFieldErrors(err));
            setServerError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <Loading />;

    return (
        <Card className="shadow-sm">
            <Card.Body>
                <h2 className="h4 mb-3">{editing ? 'Editar producto' : 'Nuevo producto'}</h2>

                {serverError && <Alert variant="danger">{serverError}</Alert>}

                <Form noValidate onSubmit={onSubmit}>
                    <Row className="g-3">
                        <Form.Group as={Col} md={6} controlId="name">
                            <Form.Label>Nombre</Form.Label>
                            <Form.Control
                                name="name"
                                autoComplete="off"
                                placeholder="Ej: Café Brasil"
                                maxLength={80}
                                value={form.name}
                                onChange={onChange}
                                isInvalid={!!errors.name}
                            />
                            <Form.Control.Feedback type="invalid">{errors.name}</Form.Control.Feedback>
                        </Form.Group>
                        <Form.Group as={Col} md={6} controlId="categoryId">
                            <Form.Label>Categoría</Form.Label>
                            <Form.Select name="categoryId" value={form.categoryId} onChange={onChange} isInvalid={!!errors.categoryId}>
                                <option value="">Selecciona una categoría</option>
                                {categories.map(c => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                    </option>
                                ))}
                            </Form.Select>
                            <Form.Control.Feedback type="invalid">{errors.categoryId}</Form.Control.Feedback>
                        </Form.Group>
                        <Form.Group as={Col} sm={6} md={3} controlId="price">
                            <Form.Label>Precio</Form.Label>
                            <Form.Control
                                type="number"
                                name="price"
                                min={1}
                                step={1}
                                autoComplete="off"
                                placeholder="Ej: 12000"
                                value={form.price}
                                onChange={onChange}
                                isInvalid={!!errors.price}
                            />
                            <Form.Control.Feedback type="invalid">{errors.price}</Form.Control.Feedback>
                        </Form.Group>
                        <Form.Group as={Col} sm={6} md={3} controlId="offerPrice">
                            <Form.Label>Precio oferta (opcional)</Form.Label>
                            <Form.Control
                                type="number"
                                name="offerPrice"
                                min={1}
                                step={1}
                                autoComplete="off"
                                placeholder="Menor al precio"
                                value={form.offerPrice}
                                onChange={onChange}
                                isInvalid={!!errors.offerPrice}
                            />
                            <Form.Control.Feedback type="invalid">{errors.offerPrice}</Form.Control.Feedback>
                        </Form.Group>
                        <Form.Group as={Col} sm={6} md={3} controlId="stock">
                            <Form.Label>Stock</Form.Label>
                            <Form.Control
                                type="number"
                                name="stock"
                                min={0}
                                step={1}
                                autoComplete="off"
                                placeholder="Ej: 20"
                                value={form.stock}
                                onChange={onChange}
                                isInvalid={!!errors.stock}
                            />
                            <Form.Control.Feedback type="invalid">{errors.stock}</Form.Control.Feedback>
                        </Form.Group>
                        <Form.Group as={Col} sm={6} md={3} controlId="criticalStock">
                            <Form.Label>Stock crítico</Form.Label>
                            <Form.Control
                                type="number"
                                name="criticalStock"
                                min={0}
                                step={1}
                                autoComplete="off"
                                placeholder="Ej: 5"
                                value={form.criticalStock}
                                onChange={onChange}
                                isInvalid={!!errors.criticalStock}
                            />
                            <Form.Control.Feedback type="invalid">{errors.criticalStock}</Form.Control.Feedback>
                        </Form.Group>
                        <Form.Group as={Col} md={6} controlId="imageUrl">
                            <Form.Label>Imagen</Form.Label>
                            <Form.Select name="imageUrl" value={form.imageUrl} onChange={onChange} isInvalid={!!errors.imageUrl}>
                                {IMAGES.map(img => (
                                    <option key={img} value={img}>
                                        {img.replace('/img/', '')}
                                    </option>
                                ))}
                            </Form.Select>
                            <Form.Control.Feedback type="invalid">{errors.imageUrl}</Form.Control.Feedback>
                        </Form.Group>
                        <Col md={6}>
                            <img src={form.imageUrl} alt="Vista previa" className="cart-img mt-md-4" />
                        </Col>
                        <Form.Group as={Col} xs={12} controlId="description">
                            <Form.Label>Descripción</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={3}
                                name="description"
                                autoComplete="off"
                                maxLength={500}
                                placeholder="Origen, notas de sabor y formato (por ejemplo, bolsa de 250 g)"
                                value={form.description}
                                onChange={onChange}
                                isInvalid={!!errors.description}
                            />
                            <Form.Control.Feedback type="invalid">{errors.description}</Form.Control.Feedback>
                            <Form.Text>{form.description.length}/500 caracteres</Form.Text>
                        </Form.Group>
                    </Row>

                    <div className="d-flex gap-2 mt-4">
                        <Button type="submit" variant="verde" disabled={saving}>
                            {saving ? <Spinner animation="border" size="sm" /> : 'Guardar'}
                        </Button>
                        <Button variant="outline-secondary" onClick={() => navigate('/admin/productos')}>
                            Cancelar
                        </Button>
                    </div>
                </Form>
            </Card.Body>
        </Card>
    );
}

export default ProductForm;
