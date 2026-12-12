import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Table, Button, Alert } from 'react-bootstrap';
import Loading from '../../components/common/Loading';
import { getCategories, deleteCategory } from '../../services/categoryService';
import { getErrorMessage } from '../../services/api';
import useFetch from '../../hooks/useFetch';

function CategoriesAdmin() {
    const location = useLocation();
    const { data: categories, setData: setCategories, loading, error: loadError } = useFetch(getCategories, []);
    const [error, setError] = useState('');
    const [message, setMessage] = useState(location.state?.message || '');

    const remove = async category => {
        if (!window.confirm(`¿Eliminar la categoría ${category.name}?`)) return;
        try {
            await deleteCategory(category.id);
            setCategories(prev => prev.filter(c => c.id !== category.id));
            setMessage(`${category.name} fue eliminada`);
            setError('');
        } catch (err) {
            // si todavia tiene productos el backend responde 409 con el motivo
            setError(getErrorMessage(err));
            setMessage('');
        }
    };

    return (
        <>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h3 mb-0">Categorías</h2>
                <Button as={Link} to="/admin/categorias/nueva" variant="verde" size="sm">
                    Nueva categoría
                </Button>
            </div>

            {message && (
                <Alert variant="success" dismissible onClose={() => setMessage('')}>
                    {message}
                </Alert>
            )}
            {(error || loadError) && <Alert variant="danger">{error || loadError}</Alert>}
            {loading && <Loading />}

            {!loading && categories && (
                <Table responsive striped className="bg-white align-middle">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Nombre</th>
                            <th>Descripción</th>
                            <th>Productos</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {categories.map(c => (
                            <tr key={c.id}>
                                <td>{c.id}</td>
                                <td>{c.name}</td>
                                <td>{c.description}</td>
                                <td>{c.productCount}</td>
                                <td className="text-nowrap">
                                    <Button as={Link} to={`/admin/categorias/${c.id}/editar`} size="sm" variant="outline-primary" className="me-1">
                                        Editar
                                    </Button>
                                    <Button size="sm" variant="outline-danger" onClick={() => remove(c)}>
                                        Eliminar
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            )}
        </>
    );
}

export default CategoriesAdmin;
