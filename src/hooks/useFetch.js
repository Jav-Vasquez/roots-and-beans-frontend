// src/hooks/useFetch.js
// hook para cargar datos del backend: guarda en el estado los datos, si esta cargando y el error
import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '../services/api';

export default function useFetch(request, deps = []) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // eslint-disable-next-line react-hooks/exhaustive-deps
    const load = useCallback(request, deps);

    const reload = useCallback(() => {
        setLoading(true);
        setError('');
        return load()
            .then(result => setData(result))
            .catch(err => setError(getErrorMessage(err)))
            .finally(() => setLoading(false));
    }, [load]);

    // se vuelve a pedir cada vez que cambian las dependencias (por ejemplo el id de la url)
    useEffect(() => {
        let active = true;
        setLoading(true);
        setError('');
        load()
            .then(result => {
                if (active) setData(result);
            })
            .catch(err => {
                if (active) setError(getErrorMessage(err));
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        // si el componente se desmonta antes de que llegue la respuesta no se actualiza el estado
        return () => {
            active = false;
        };
    }, [load]);

    return { data, setData, loading, error, reload };
}
