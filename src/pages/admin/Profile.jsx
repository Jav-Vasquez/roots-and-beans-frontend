import { useState } from 'react';
import { Card, Row, Col, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { useAuth } from '../../context/AppContext';
import { updateUser } from '../../services/userService';
import { getErrorMessage } from '../../services/api';
import { isValidName } from '../../utils/helpers';

// perfil del administrador que inicio sesion
function Profile() {
    const { user, saveSession } = useAuth();
    const [form, setForm] = useState({ name: user.name, lastName: user.lastName, address: user.address || '', password: '' });
    const [errors, setErrors] = useState({});
    const [msg, setMsg] = useState('');
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    const onChange = e => {
        setForm({ ...form, [e.target.name]: e.target.value });
        if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
    };

    const validate = () => {
        const errs = {};
        if (!isValidName(form.name)) errs.name = 'El nombre solo puede tener letras (2 a 50)';
        if (!isValidName(form.lastName)) errs.lastName = 'Los apellidos solo pueden tener letras (2 a 50)';
        if (form.address.trim().length < 5) errs.address = 'Escribe la calle y el número';
        if (form.password && (form.password.length < 6 || form.password.length > 20)) {
            errs.password = 'La nueva contraseña debe tener entre 6 y 20 caracteres';
        }
        return errs;
    };

    const onSubmit = async e => {
        e.preventDefault();
        const errs = validate();
        setErrors(errs);
        setMsg('');
        setError('');
        if (Object.keys(errs).length > 0) return;

        setSaving(true);
        try {
            // se mandan todos los datos del usuario, cambiando solo los del formulario
            const updated = await updateUser(user.id, {
                ...user,
                name: form.name.trim(),
                lastName: form.lastName.trim(),
                address: form.address.trim(),
                password: form.password
            });
            // se actualiza la sesion para que el nombre nuevo se vea altiro
            saveSession(updated);
            setForm({ ...form, password: '' });
            setMsg('Datos actualizados correctamente');
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Card className="shadow-sm" style={{ maxWidth: '720px' }}>
            <Card.Body>
                <h2 className="h4">Perfil</h2>
                <p className="text-muted small mb-3">
                    {user.email} | {user.role} | RUN {user.run}
                </p>

                {msg && <Alert variant="success">{msg}</Alert>}
                {error && <Alert variant="danger">{error}</Alert>}

                <Form noValidate onSubmit={onSubmit}>
                    <Row className="g-3">
                        <Form.Group as={Col} md={6} controlId="name">
                            <Form.Label>Nombre</Form.Label>
                            <Form.Control
                                name="name"
                                autoComplete="given-name"
                                placeholder="Tu nombre"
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
                                autoComplete="family-name"
                                placeholder="Tus apellidos"
                                maxLength={50}
                                value={form.lastName}
                                onChange={onChange}
                                isInvalid={!!errors.lastName}
                            />
                            <Form.Control.Feedback type="invalid">{errors.lastName}</Form.Control.Feedback>
                        </Form.Group>
                        <Form.Group as={Col} xs={12} controlId="address">
                            <Form.Label>Dirección</Form.Label>
                            <Form.Control
                                name="address"
                                autoComplete="street-address"
                                placeholder="Calle, número y depto"
                                maxLength={120}
                                value={form.address}
                                onChange={onChange}
                                isInvalid={!!errors.address}
                            />
                            <Form.Control.Feedback type="invalid">{errors.address}</Form.Control.Feedback>
                        </Form.Group>
                        <Form.Group as={Col} md={6} controlId="password">
                            <Form.Label>Nueva contraseña (opcional)</Form.Label>
                            <Form.Control
                                type="password"
                                name="password"
                                autoComplete="new-password"
                                placeholder="Déjala vacía para no cambiarla"
                                maxLength={20}
                                value={form.password}
                                onChange={onChange}
                                isInvalid={!!errors.password}
                            />
                            <Form.Control.Feedback type="invalid">{errors.password}</Form.Control.Feedback>
                        </Form.Group>
                    </Row>
                    <Button type="submit" variant="verde" className="mt-3" disabled={saving}>
                        {saving ? <Spinner animation="border" size="sm" /> : 'Guardar cambios'}
                    </Button>
                </Form>
            </Card.Body>
        </Card>
    );
}

export default Profile;
