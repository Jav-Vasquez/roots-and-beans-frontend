import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, Row, Col, Form, Button, Badge, Alert, Spinner } from 'react-bootstrap';
import CartTable from '../components/cart/CartTable';
import { useCart, useAuth } from '../context/AppContext';
import { createOrder } from '../services/orderService';
import { getErrorMessage, getFieldErrors } from '../services/api';
import { REGIONS } from '../data/regions';
import { formatPrice } from '../utils/helpers';
import { validateCheckout, hasErrors } from '../utils/validators';

function Checkout() {
    const { cart, cartTotal, clearCart } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();

    // si el usuario inicio sesion sus datos se completan solos
    const [form, setForm] = useState({
        name: user?.name || '',
        lastName: user?.lastName || '',
        email: user?.email || '',
        street: user?.address || '',
        apartment: '',
        region: user?.region || '',
        commune: user?.commune || '',
        notes: ''
    });
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState('');
    const [sending, setSending] = useState(false);

    if (cart.length === 0) {
        return (
            <div className="text-center">
                <h2>Checkout</h2>
                <Alert variant="light">No tienes productos en el carrito.</Alert>
                <Link to="/productos">Ir a productos</Link>
            </div>
        );
    }

    const onChange = e => {
        const { name, value } = e.target;
        // si cambia la region se borra la comuna que estaba elegida
        if (name === 'region') {
            setForm({ ...form, region: value, commune: '' });
        } else {
            setForm({ ...form, [name]: value });
        }
        // al corregir un campo se quita su error
        if (errors[name]) {
            setErrors({ ...errors, [name]: '' });
        }
    };

    const onSubmit = async e => {
        e.preventDefault();
        const errs = validateCheckout(form);
        setErrors(errs);
        setServerError('');
        if (hasErrors(errs)) return;

        setSending(true);
        try {
            // POST /api/orders: el backend calcula el total, simula el pago y descuenta stock
            const order = await createOrder(form, cart);
            if (order.status === 'Pagada') {
                clearCart();
                navigate(`/compra/exitosa/${order.id}`);
            } else {
                navigate(`/compra/error/${order.id}`);
            }
        } catch (err) {
            setErrors(getFieldErrors(err));
            setServerError(getErrorMessage(err));
        } finally {
            setSending(false);
        }
    };

    return (
        <Card className="shadow-sm mx-auto" style={{ maxWidth: '900px' }}>
            <Card.Body>
                <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                    <div>
                        <h2 className="h4 mb-0">Carrito de compra</h2>
                        <small className="text-muted">Completa la siguiente información</small>
                    </div>
                    <Badge bg="success" className="fs-6 p-2">
                        Total a pagar: {formatPrice(cartTotal)}
                    </Badge>
                </div>

                <CartTable items={cart} />

                {serverError && (
                    <Alert variant="danger" className="mt-3">
                        {serverError}
                    </Alert>
                )}

                <Form noValidate onSubmit={onSubmit} className="mt-4">
                    <h5>Información del cliente</h5>
                    <Row className="g-3 mb-4">
                        <Form.Group as={Col} md={6} controlId="name">
                            <Form.Label>Nombre*</Form.Label>
                            <Form.Control
                                name="name"
                                autoComplete="given-name"
                                placeholder="Ej: Ana"
                                maxLength={50}
                                value={form.name}
                                onChange={onChange}
                                isInvalid={!!errors.name}
                            />
                            <Form.Control.Feedback type="invalid">{errors.name}</Form.Control.Feedback>
                        </Form.Group>
                        <Form.Group as={Col} md={6} controlId="lastName">
                            <Form.Label>Apellidos*</Form.Label>
                            <Form.Control
                                name="lastName"
                                autoComplete="family-name"
                                placeholder="Ej: Rojas Pérez"
                                maxLength={50}
                                value={form.lastName}
                                onChange={onChange}
                                isInvalid={!!errors.lastName}
                            />
                            <Form.Control.Feedback type="invalid">{errors.lastName}</Form.Control.Feedback>
                        </Form.Group>
                        <Form.Group as={Col} md={6} controlId="email">
                            <Form.Label>Correo*</Form.Label>
                            <Form.Control
                                type="email"
                                name="email"
                                autoComplete="email"
                                placeholder="nombre@gmail.com"
                                maxLength={100}
                                value={form.email}
                                onChange={onChange}
                                isInvalid={!!errors.email}
                            />
                            <Form.Control.Feedback type="invalid">{errors.email}</Form.Control.Feedback>
                        </Form.Group>
                    </Row>

                    <h5>Dirección de entrega de los productos</h5>
                    <Row className="g-3 mb-4">
                        <Form.Group as={Col} md={6} controlId="street">
                            <Form.Label>Calle*</Form.Label>
                            <Form.Control
                                name="street"
                                autoComplete="address-line1"
                                placeholder="Ej: Los Aromos 123"
                                maxLength={120}
                                value={form.street}
                                onChange={onChange}
                                isInvalid={!!errors.street}
                            />
                            <Form.Control.Feedback type="invalid">{errors.street}</Form.Control.Feedback>
                        </Form.Group>
                        <Form.Group as={Col} md={6} controlId="apartment">
                            <Form.Label>Departamento (opcional)</Form.Label>
                            <Form.Control
                                name="apartment"
                                autoComplete="address-line2"
                                placeholder="Ej: 603"
                                maxLength={10}
                                value={form.apartment}
                                onChange={onChange}
                                isInvalid={!!errors.apartment}
                            />
                            <Form.Control.Feedback type="invalid">{errors.apartment}</Form.Control.Feedback>
                        </Form.Group>
                        <Form.Group as={Col} md={6} controlId="region">
                            <Form.Label>Región*</Form.Label>
                            <Form.Select
                                name="region"
                                autoComplete="address-level1"
                                value={form.region}
                                onChange={onChange}
                                isInvalid={!!errors.region}
                            >
                                <option value="">Selecciona una región</option>
                                {Object.keys(REGIONS).map(r => (
                                    <option key={r} value={r}>
                                        {r}
                                    </option>
                                ))}
                            </Form.Select>
                            <Form.Control.Feedback type="invalid">{errors.region}</Form.Control.Feedback>
                        </Form.Group>
                        <Form.Group as={Col} md={6} controlId="commune">
                            <Form.Label>Comuna*</Form.Label>
                            <Form.Select
                                name="commune"
                                autoComplete="address-level2"
                                value={form.commune}
                                onChange={onChange}
                                isInvalid={!!errors.commune}
                                disabled={!form.region}
                            >
                                <option value="">Selecciona una comuna</option>
                                {form.region &&
                                    REGIONS[form.region].map(c => (
                                        <option key={c} value={c}>
                                            {c}
                                        </option>
                                    ))}
                            </Form.Select>
                            <Form.Control.Feedback type="invalid">{errors.commune}</Form.Control.Feedback>
                        </Form.Group>
                        <Form.Group as={Col} xs={12} controlId="notes">
                            <Form.Label>Indicaciones para la entrega (opcional)</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={2}
                                name="notes"
                                autoComplete="off"
                                maxLength={300}
                                placeholder="Ej: entre calles, color del edificio, no tiene timbre"
                                value={form.notes}
                                onChange={onChange}
                                isInvalid={!!errors.notes}
                            />
                            <Form.Control.Feedback type="invalid">{errors.notes}</Form.Control.Feedback>
                        </Form.Group>
                    </Row>

                    <div className="text-end">
                        <Button type="submit" variant="verde" size="lg" disabled={sending}>
                            {sending ? <Spinner animation="border" size="sm" /> : `Pagar ahora ${formatPrice(cartTotal)}`}
                        </Button>
                    </div>
                </Form>
            </Card.Body>
        </Card>
    );
}

export default Checkout;
