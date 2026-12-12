import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, Row, Col, Form, Button, Alert, Spinner } from 'react-bootstrap';
import Loading from '../../components/common/Loading';
import { createUser, updateUser, getUser } from '../../services/userService';
import { getErrorMessage, getFieldErrors } from '../../services/api';
import { REGIONS } from '../../data/regions';
import { normalizeRun } from '../../utils/helpers';
import { validateUser, hasErrors } from '../../utils/validators';

const emptyUser = { run: '', name: '', lastName: '', email: '', password: '', role: 'cliente', region: '', commune: '', address: '' };

// formulario para nuevo usuario y para editar uno existente
function UserForm() {
    const { id } = useParams();
    const navigate = useNavigate();
    const editing = Boolean(id);

    const [form, setForm] = useState(emptyUser);
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState('');
    const [loading, setLoading] = useState(editing);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!editing) return;
        getUser(id)
            // al editar la contraseña queda vacia: si no se escribe una nueva se mantiene la anterior
            .then(u => setForm({ ...emptyUser, ...u, region: u.region || '', commune: u.commune || '', address: u.address || '', password: '' }))
            .catch(err => setServerError(getErrorMessage(err)))
            .finally(() => setLoading(false));
    }, [id, editing]);

    const onChange = e => {
        const { name, value } = e.target;
        if (name === 'region') {
            setForm({ ...form, region: value, commune: '' });
        } else {
            setForm({ ...form, [name]: value });
        }
        if (errors[name]) setErrors({ ...errors, [name]: '' });
    };

    const onSubmit = async e => {
        e.preventDefault();
        const errs = validateUser(form, editing);
        setErrors(errs);
        setServerError('');
        if (hasErrors(errs)) return;

        const data = {
            run: normalizeRun(form.run),
            name: form.name.trim(),
            lastName: form.lastName.trim(),
            email: form.email.trim(),
            password: form.password,
            role: form.role,
            region: form.region,
            commune: form.commune,
            address: form.address.trim()
        };

        setSaving(true);
        try {
            if (editing) {
                await updateUser(id, data);
            } else {
                await createUser(data);
            }
            navigate('/admin/usuarios', { state: { message: editing ? 'Usuario actualizado' : 'Usuario creado' } });
        } catch (err) {
            // RUN o correo repetido (409) se muestran en su campo
            const fieldErrors = getFieldErrors(err);
            const message = getErrorMessage(err);
            if (message.includes('RUN')) setErrors({ ...fieldErrors, run: message });
            else if (message.includes('correo')) setErrors({ ...fieldErrors, email: message });
            else {
                setErrors(fieldErrors);
                setServerError(message);
            }
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <Loading />;

    return (
        <Card className="shadow-sm">
            <Card.Body>
                <h2 className="h4 mb-3">{editing ? 'Editar usuario' : 'Nuevo usuario'}</h2>
                {serverError && <Alert variant="danger">{serverError}</Alert>}

                <Form noValidate onSubmit={onSubmit}>
                    <Row className="g-3">
                        <Form.Group as={Col} md={6} controlId="run">
                            <Form.Label>RUN</Form.Label>
                            <Form.Control
                                name="run"
                                autoComplete="off"
                                placeholder="Ej: 12345678-K"
                                maxLength={12}
                                value={form.run}
                                onChange={onChange}
                                isInvalid={!!errors.run}
                            />
                            <Form.Control.Feedback type="invalid">{errors.run}</Form.Control.Feedback>
                        </Form.Group>
                        <Form.Group as={Col} md={6} controlId="role">
                            <Form.Label>Tipo de usuario</Form.Label>
                            <Form.Select name="role" value={form.role} onChange={onChange} isInvalid={!!errors.role}>
                                <option value="cliente">Cliente</option>
                                <option value="admin">Administrador</option>
                            </Form.Select>
                            <Form.Control.Feedback type="invalid">{errors.role}</Form.Control.Feedback>
                        </Form.Group>
                        <Form.Group as={Col} md={6} controlId="name">
                            <Form.Label>Nombre</Form.Label>
                            <Form.Control
                                name="name"
                                autoComplete="off"
                                placeholder="Ej: Pedro"
                                maxLength={50}
                                value={form.name}
                                onChange={onChange}
                                isInvalid={!!errors.name}
                            />
                            <Form.Control.Feedback type="invalid">{errors.name}</Form.Control.Feedback>
                        </Form.Group>
                        <Form.Group as={Col} md={6} controlId="lastName">
                            <Form.Label>Apellidos</Form.Label>
                            <Form.Control
                                name="lastName"
                                autoComplete="off"
                                placeholder="Ej: Soto Muñoz"
                                maxLength={50}
                                value={form.lastName}
                                onChange={onChange}
                                isInvalid={!!errors.lastName}
                            />
                            <Form.Control.Feedback type="invalid">{errors.lastName}</Form.Control.Feedback>
                        </Form.Group>
                        <Form.Group as={Col} md={6} controlId="email">
                            <Form.Label>Correo</Form.Label>
                            <Form.Control
                                type="email"
                                name="email"
                                autoComplete="off"
                                placeholder="nombre@duoc.cl"
                                maxLength={100}
                                value={form.email}
                                onChange={onChange}
                                isInvalid={!!errors.email}
                            />
                            <Form.Control.Feedback type="invalid">{errors.email}</Form.Control.Feedback>
                        </Form.Group>
                        <Form.Group as={Col} md={6} controlId="password">
                            <Form.Label>{editing ? 'Nueva contraseña (opcional)' : 'Contraseña'}</Form.Label>
                            <Form.Control
                                type="password"
                                name="password"
                                autoComplete="new-password"
                                placeholder={editing ? 'Déjala vacía para no cambiarla' : 'Entre 6 y 20 caracteres'}
                                maxLength={20}
                                value={form.password}
                                onChange={onChange}
                                isInvalid={!!errors.password}
                            />
                            <Form.Control.Feedback type="invalid">{errors.password}</Form.Control.Feedback>
                        </Form.Group>
                        <Form.Group as={Col} md={6} controlId="region">
                            <Form.Label>Región</Form.Label>
                            <Form.Select name="region" value={form.region} onChange={onChange} isInvalid={!!errors.region}>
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
                            <Form.Label>Comuna</Form.Label>
                            <Form.Select name="commune" value={form.commune} onChange={onChange} isInvalid={!!errors.commune} disabled={!form.region}>
                                <option value="">Selecciona una comuna</option>
                                {form.region &&
                                    (REGIONS[form.region] || []).map(c => (
                                        <option key={c} value={c}>
                                            {c}
                                        </option>
                                    ))}
                            </Form.Select>
                            <Form.Control.Feedback type="invalid">{errors.commune}</Form.Control.Feedback>
                        </Form.Group>
                        <Form.Group as={Col} xs={12} controlId="address">
                            <Form.Label>Dirección</Form.Label>
                            <Form.Control
                                name="address"
                                autoComplete="off"
                                placeholder="Calle, número y depto"
                                maxLength={120}
                                value={form.address}
                                onChange={onChange}
                                isInvalid={!!errors.address}
                            />
                            <Form.Control.Feedback type="invalid">{errors.address}</Form.Control.Feedback>
                        </Form.Group>
                    </Row>

                    <div className="d-flex gap-2 mt-4">
                        <Button type="submit" variant="verde" disabled={saving}>
                            {saving ? <Spinner animation="border" size="sm" /> : 'Guardar'}
                        </Button>
                        <Button variant="outline-secondary" onClick={() => navigate('/admin/usuarios')}>
                            Cancelar
                        </Button>
                    </div>
                </Form>
            </Card.Body>
        </Card>
    );
}

export default UserForm;
