import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import Loading from '../../components/common/Loading';
import { createCategory, updateCategory, getCategory } from '../../services/categoryService';
import { getErrorMessage, getFieldErrors } from '../../services/api';
import { validateCategory, hasErrors } from '../../utils/validators';

// formulario para nueva categoria y para editar una existente
function CategoryForm() {
    const { id } = useParams();
    const navigate = useNavigate();
    const editing = Boolean(id);

    const [form, setForm] = useState({ name: '', description: '', imageUrl: '/img/logo.png' });
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState('');
    const [loading, setLoading] = useState(editing);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!editing) return;
        getCategory(id)
            .then(c => setForm({ name: c.name, description: c.description || '', imageUrl: c.imageUrl || '' }))
            .catch(err => setServerError(getErrorMessage(err)))
            .finally(() => setLoading(false));
    }, [id, editing]);

    const onChange = e => {
        setForm({ ...form, [e.target.name]: e.target.value });
        if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
    };

    const onSubmit = async e => {
        e.preventDefault();
        const errs = validateCategory(form);
        setErrors(errs);
        setServerError('');
        if (hasErrors(errs)) return;

        const data = { name: form.name.trim(), description: form.description.trim(), imageUrl: form.imageUrl.trim() };
        setSaving(true);
        try {
            if (editing) {
                await updateCategory(id, data);
            } else {
                await createCategory(data);
            }
            navigate('/admin/categorias', { state: { message: editing ? 'Categoría actualizada' : 'Categoría creada' } });
        } catch (err) {
            // si el nombre ya existe el backend responde 409 con el mensaje
            const fieldErrors = getFieldErrors(err);
            const message = getErrorMessage(err);
            setErrors(message.includes('nombre') ? { ...fieldErrors, name: message } : fieldErrors);
            if (!message.includes('nombre')) setServerError(message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <Loading />;

    return (
        <Card className="shadow-sm" style={{ maxWidth: '640px' }}>
            <Card.Body>
                <h2 className="h4 mb-3">{editing ? 'Editar categoría' : 'Nueva categoría'}</h2>
                {serverError && <Alert variant="danger">{serverError}</Alert>}
                <Form noValidate onSubmit={onSubmit}>
                    <Form.Group className="mb-3" controlId="name">
                        <Form.Label>Nombre</Form.Label>
                        <Form.Control
                            name="name"
                            autoComplete="off"
                            placeholder="Ej: Cacao"
                            maxLength={50}
                            value={form.name}
                            onChange={onChange}
                            isInvalid={!!errors.name}
                        />
                        <Form.Control.Feedback type="invalid">{errors.name}</Form.Control.Feedback>
                    </Form.Group>
                    <Form.Group className="mb-3" controlId="description">
                        <Form.Label>Descripción</Form.Label>
                        <Form.Control
                            as="textarea"
                            rows={2}
                            name="description"
                            autoComplete="off"
                            maxLength={300}
                            placeholder="Qué productos incluye esta categoría"
                            value={form.description}
                            onChange={onChange}
                            isInvalid={!!errors.description}
                        />
                        <Form.Control.Feedback type="invalid">{errors.description}</Form.Control.Feedback>
                    </Form.Group>
                    <Form.Group className="mb-3" controlId="imageUrl">
                        <Form.Label>Imagen (ruta dentro de public)</Form.Label>
                        <Form.Control
                            name="imageUrl"
                            autoComplete="off"
                            placeholder="/img/logo.png"
                            value={form.imageUrl}
                            onChange={onChange}
                            isInvalid={!!errors.imageUrl}
                        />
                        <Form.Control.Feedback type="invalid">{errors.imageUrl}</Form.Control.Feedback>
                    </Form.Group>
                    <div className="d-flex gap-2">
                        <Button type="submit" variant="verde" disabled={saving}>
                            {saving ? <Spinner animation="border" size="sm" /> : 'Guardar'}
                        </Button>
                        <Button variant="outline-secondary" onClick={() => navigate('/admin/categorias')}>
                            Cancelar
                        </Button>
                    </div>
                </Form>
            </Card.Body>
        </Card>
    );
}

export default CategoryForm;
