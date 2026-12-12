import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { useAuth } from '../context/AppContext';
import { getErrorMessage, getFieldErrors } from '../services/api';
import { REGIONS } from '../data/regions';
import { isValidEmail, isValidName, isValidRun, normalizeRun } from '../utils/helpers';

// formulario con react-hook-form: las reglas de cada campo van dentro de register()
// y el mensaje de error se muestra debajo del campo con Form.Control.Feedback
function Register() {
    const { register: createAccount } = useAuth();
    const navigate = useNavigate();
    const [serverError, setServerError] = useState('');
    const {
        register,
        handleSubmit,
        watch,
        setValue,
        setError,
        formState: { errors, isSubmitting }
    } = useForm({ defaultValues: { region: '', commune: '' } });

    const region = watch('region');

    const onSubmit = async data => {
        setServerError('');
        const { confirm, ...user } = data;
        try {
            // POST /api/auth/register: el backend vuelve a validar y revisa que el RUN y el correo no existan
            await createAccount({ ...user, run: normalizeRun(user.run), email: user.email.trim() });
            navigate('/', { replace: true });
        } catch (err) {
            // los errores de cada campo que manda Spring se muestran en su input
            const fieldErrors = getFieldErrors(err);
            Object.entries(fieldErrors).forEach(([field, message]) => setError(field, { message }));
            const message = getErrorMessage(err);
            if (message.includes('correo')) setError('email', { message });
            else if (message.includes('RUN')) setError('run', { message });
            else setServerError(message);
        }
    };

    return (
        <Row className="justify-content-center">
            <Col xs={12} lg={8}>
                <Card className="shadow-sm">
                    <Card.Body className="p-4">
                        <h2 className="text-center mb-3">Crear cuenta</h2>

                        {serverError && <Alert variant="danger">{serverError}</Alert>}

                        <Form noValidate onSubmit={handleSubmit(onSubmit)}>
                            <Row className="g-3">
                                <Form.Group as={Col} md={6} controlId="run">
                                    <Form.Label>RUN</Form.Label>
                                    <Form.Control
                                        autoComplete="off"
                                        placeholder="Ej: 12345678-K"
                                        maxLength={12}
                                        {...register('run', {
                                            required: 'El RUN es obligatorio',
                                            validate: value => isValidRun(value) || 'El RUN no es válido, revisa el dígito verificador'
                                        })}
                                        isInvalid={!!errors.run}
                                    />
                                    <Form.Control.Feedback type="invalid">{errors.run?.message}</Form.Control.Feedback>
                                    <Form.Text>Sin puntos y con guion.</Form.Text>
                                </Form.Group>
                                <Col md={6} className="d-none d-md-block" />
                                <Form.Group as={Col} md={6} controlId="name">
                                    <Form.Label>Nombre</Form.Label>
                                    <Form.Control
                                        autoComplete="given-name"
                                        placeholder="Ej: Ana"
                                        maxLength={50}
                                        {...register('name', {
                                            required: 'El nombre es obligatorio',
                                            validate: value => isValidName(value) || 'El nombre solo puede tener letras (2 a 50)'
                                        })}
                                        isInvalid={!!errors.name}
                                    />
                                    <Form.Control.Feedback type="invalid">{errors.name?.message}</Form.Control.Feedback>
                                </Form.Group>
                                <Form.Group as={Col} md={6} controlId="lastName">
                                    <Form.Label>Apellidos</Form.Label>
                                    <Form.Control
                                        autoComplete="family-name"
                                        placeholder="Ej: Rojas Pérez"
                                        maxLength={50}
                                        {...register('lastName', {
                                            required: 'Los apellidos son obligatorios',
                                            validate: value => isValidName(value) || 'Los apellidos solo pueden tener letras (2 a 50)'
                                        })}
                                        isInvalid={!!errors.lastName}
                                    />
                                    <Form.Control.Feedback type="invalid">{errors.lastName?.message}</Form.Control.Feedback>
                                </Form.Group>
                                <Form.Group as={Col} xs={12} controlId="email">
                                    <Form.Label>Correo</Form.Label>
                                    <Form.Control
                                        type="email"
                                        autoComplete="email"
                                        placeholder="nombre@gmail.com"
                                        maxLength={100}
                                        {...register('email', {
                                            required: 'El correo es obligatorio',
                                            validate: value => isValidEmail(value) || 'Usa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com'
                                        })}
                                        isInvalid={!!errors.email}
                                    />
                                    <Form.Control.Feedback type="invalid">{errors.email?.message}</Form.Control.Feedback>
                                </Form.Group>
                                <Form.Group as={Col} md={6} controlId="password">
                                    <Form.Label>Contraseña</Form.Label>
                                    <Form.Control
                                        type="password"
                                        autoComplete="new-password"
                                        placeholder="Entre 6 y 20 caracteres"
                                        maxLength={20}
                                        {...register('password', {
                                            required: 'La contraseña es obligatoria',
                                            minLength: { value: 6, message: 'Mínimo 6 caracteres' },
                                            maxLength: { value: 20, message: 'Máximo 20 caracteres' }
                                        })}
                                        isInvalid={!!errors.password}
                                    />
                                    <Form.Control.Feedback type="invalid">{errors.password?.message}</Form.Control.Feedback>
                                </Form.Group>
                                <Form.Group as={Col} md={6} controlId="confirm">
                                    <Form.Label>Confirmar contraseña</Form.Label>
                                    <Form.Control
                                        type="password"
                                        autoComplete="new-password"
                                        placeholder="Repite la contraseña"
                                        maxLength={20}
                                        {...register('confirm', {
                                            required: 'Confirma la contraseña',
                                            validate: value => value === watch('password') || 'Las contraseñas no coinciden'
                                        })}
                                        isInvalid={!!errors.confirm}
                                    />
                                    <Form.Control.Feedback type="invalid">{errors.confirm?.message}</Form.Control.Feedback>
                                </Form.Group>
                                <Form.Group as={Col} md={6} controlId="region">
                                    <Form.Label>Región</Form.Label>
                                    <Form.Select autoComplete="address-level1" {...register('region', {
                                            required: 'Selecciona una región',
                                            // si cambia la region se borra la comuna elegida
                                            onChange: () => setValue('commune', '')
                                        })} isInvalid={!!errors.region}>
                                        <option value="">Selecciona una región</option>
                                        {Object.keys(REGIONS).map(r => (
                                            <option key={r} value={r}>
                                                {r}
                                            </option>
                                        ))}
                                    </Form.Select>
                                    <Form.Control.Feedback type="invalid">{errors.region?.message}</Form.Control.Feedback>
                                </Form.Group>
                                <Form.Group as={Col} md={6} controlId="commune">
                                    <Form.Label>Comuna</Form.Label>
                                    <Form.Select
                                        autoComplete="address-level2"
                                        {...register('commune', { required: 'Selecciona una comuna' })}
                                        isInvalid={!!errors.commune}
                                        disabled={!region}
                                    >
                                        <option value="">Selecciona una comuna</option>
                                        {region &&
                                            REGIONS[region].map(c => (
                                                <option key={c} value={c}>
                                                    {c}
                                                </option>
                                            ))}
                                    </Form.Select>
                                    <Form.Control.Feedback type="invalid">{errors.commune?.message}</Form.Control.Feedback>
                                </Form.Group>
                                <Form.Group as={Col} xs={12} controlId="address">
                                    <Form.Label>Dirección</Form.Label>
                                    <Form.Control
                                        autoComplete="street-address"
                                        placeholder="Calle, número y depto"
                                        maxLength={120}
                                        {...register('address', {
                                            required: 'La dirección es obligatoria',
                                            minLength: { value: 5, message: 'Escribe la calle y el número' }
                                        })}
                                        isInvalid={!!errors.address}
                                    />
                                    <Form.Control.Feedback type="invalid">{errors.address?.message}</Form.Control.Feedback>
                                </Form.Group>
                            </Row>

                            <Button type="submit" variant="verde" className="w-100 mt-4" disabled={isSubmitting}>
                                {isSubmitting ? <Spinner animation="border" size="sm" /> : 'Registrarme'}
                            </Button>
                            <p className="text-center small mt-3 mb-0">
                                ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
                            </p>
                        </Form>
                    </Card.Body>
                </Card>
            </Col>
        </Row>
    );
}

export default Register;
