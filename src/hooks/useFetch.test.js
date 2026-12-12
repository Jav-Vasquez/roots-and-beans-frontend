import { renderHook, waitFor } from '@testing-library/react';
import useFetch from './useFetch';

describe('Hook useFetch', () => {
    it('parte cargando y luego guarda los datos que devuelve la petición', async () => {
        const request = jest.fn().mockResolvedValue([{ id: 1, name: 'Café' }]);
        const { result } = renderHook(() => useFetch(request, []));

        expect(result.current.loading).toBe(true);
        await waitFor(() => expect(result.current.loading).toBe(false));

        expect(result.current.data).toEqual([{ id: 1, name: 'Café' }]);
        expect(result.current.error).toBe('');
        expect(request).toHaveBeenCalledTimes(1);
    });

    it('si la petición falla deja el mensaje de error del backend', async () => {
        const request = jest.fn().mockRejectedValue({ response: { status: 404, data: { message: 'Producto no encontrado' } } });
        const { result } = renderHook(() => useFetch(request, []));

        await waitFor(() => expect(result.current.loading).toBe(false));

        expect(result.current.data).toBeNull();
        expect(result.current.error).toBe('Producto no encontrado');
    });

    it('vuelve a pedir los datos cuando cambia una dependencia (por ejemplo el id)', async () => {
        const request = jest.fn(id => Promise.resolve({ id }));
        const { result, rerender } = renderHook(({ id }) => useFetch(() => request(id), [id]), { initialProps: { id: 1 } });
        await waitFor(() => expect(result.current.data).toEqual({ id: 1 }));

        rerender({ id: 2 });

        await waitFor(() => expect(result.current.data).toEqual({ id: 2 }));
        expect(request).toHaveBeenCalledTimes(2);
    });
});
