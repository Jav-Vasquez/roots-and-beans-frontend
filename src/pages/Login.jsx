import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { useAuth } from '../context/AppContext';
import { getErrorMessage } from '../services/api';
import { validateLogin } from '../utils/validators';

function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState({});
    const [error, setError] = useState('');
    const [sending, setSending] = useState(false);

    // si ProtectedRoute nos mando al login, viene la pagina a la que se queria entrar
    const from = location.state?.from;
    const notice = location.state?.message;

    const onSubmit = async e => {
        e.preventDefault();
        const errs = validateLogin(email, password);
        setErrors(errs);
        setError('');
        if (Object.keys(errs).length > 0) return;

        setSending(true);
        try {
            // POST /api/auth/login: si las credenciales sirven el backend devuelve el token
            const user = await login(email, password);
            // el administrador entra directo a su panel; si venia de una ruta protegida vuelve a ella
            navigate(from || (user.role === 'admin' ? '/admin' : '/'), { replace: true });
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSending(false);
        }
    };

    return (
        <Row className="justify-content-center">
            <Col xs={12} sm={10} md={6} lg={5}>
                <Card className="shadow-sm">
                    <Card.Body className="p-4">
                        <h2 className="text-center mb-3">Iniciar sesión</h2>

                        {notice && !error && <Alert variant="warning">{notice}</Alert>}
                        {/* el mensaje de error solo aparece cuando hay un error */}
                        {error && <Alert variant="danger">{error}</Alert>}

                        <Form noValidate onSubmit={onSubmit}>
                            <Form.Group className="mb-3" controlId="email">
                                <Form.Label>Correo</Form.Label>
                                <Form.Control
                                    type="email"
                                    autoComplete="email"
                                    placeholder="nombre@duoc.cl"
                                    maxLength={100}
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    isInvalid={!!errors.email}
                                />
                                <Form.Control.Feedback type="invalid">{errors.email}</Form.Control.Feedback>
                            </Form.Group>
                            <Form.Group className="mb-3" controlId="password">
                                <Form.Label>Contraseña</Form.Label>
                                <Form.Control
                                    type="password"
                                    autoComplete="current-password"
                                    placeholder="Tu contraseña"
                                    maxLength={20}
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    isInvalid={!!errors.password}
                                />
                                <Form.Control.Feedback type="invalid">{errors.password}</Form.Control.Feedback>
                            </Form.Group>
                            <Button type="submit" variant="verde" className="w-100" disabled={sending}>
                                {sending ? <Spinner animation="border" size="sm" /> : 'Ingresar'}
                            </Button>
                        </Form>

                        <p className="text-center small mt-3 mb-0">
                            ¿No tienes cuenta? <Link to="/registro">Regístrate aquí</Link>
                        </p>
                    </Card.Body>
                </Card>
            </Col>
        </Row>
    );
}

export default Login;
