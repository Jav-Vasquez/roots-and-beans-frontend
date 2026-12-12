import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Table, Button, Badge, Alert } from 'react-bootstrap';
import Loading from '../../components/common/Loading';
import { getUsers, deleteUser } from '../../services/userService';
import { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AppContext';
import useFetch from '../../hooks/useFetch';

function UsersAdmin() {
    const { user: me } = useAuth();
    const location = useLocation();
    const { data: users, setData: setUsers, loading, error: loadError } = useFetch(getUsers, []);
    const [error, setError] = useState('');
    const [message, setMessage] = useState(location.state?.message || '');

    const remove = async user => {
        if (!window.confirm(`¿Eliminar a ${user.name} ${user.lastName}?`)) return;
        try {
            await deleteUser(user.id);
            setUsers(prev => prev.filter(u => u.id !== user.id));
            setMessage(`${user.name} ${user.lastName} fue eliminado`);
            setError('');
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    return (
        <>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h3 mb-0">Usuarios</h2>
                <Button as={Link} to="/admin/usuarios/nuevo" variant="verde" size="sm">
                    Nuevo usuario
                </Button>
            </div>

            {message && (
                <Alert variant="success" dismissible onClose={() => setMessage('')}>
                    {message}
                </Alert>
            )}
            {(error || loadError) && <Alert variant="danger">{error || loadError}</Alert>}
            {loading && <Loading />}

            {!loading && users && (
                <Table responsive striped className="bg-white align-middle">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>RUN</th>
                            <th>Nombre</th>
                            <th>Correo</th>
                            <th>Rol</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(u => (
                            <tr key={u.id}>
                                <td>{u.id}</td>
                                <td className="text-nowrap">{u.run}</td>
                                <td>
                                    {u.name} {u.lastName}
                                </td>
                                <td>{u.email}</td>
                                <td>
                                    <Badge bg={u.role === 'admin' ? 'dark' : 'secondary'}>{u.role}</Badge>
                                </td>
                                <td className="text-nowrap">
                                    <Button as={Link} to={`/admin/usuarios/${u.id}`} size="sm" variant="outline-secondary" className="me-1">
                                        Ver
                                    </Button>
                                    <Button as={Link} to={`/admin/usuarios/${u.id}/editar`} size="sm" variant="outline-primary" className="me-1">
                                        Editar
                                    </Button>
                                    {/* el admin no se puede borrar a si mismo (el backend tambien lo impide) */}
                                    {u.id !== me.id && (
                                        <Button size="sm" variant="outline-danger" onClick={() => remove(u)}>
                                            Eliminar
                                        </Button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            )}
        </>
    );
}

export default UsersAdmin;
