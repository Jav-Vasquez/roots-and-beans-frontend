import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ProductsAdmin from './ProductsAdmin';
import { getProducts, deleteProduct } from '../../services/productService';
import { renderWithProviders, PRODUCTS } from '../../testUtils';

jest.mock('../../services/productService');

describe('Componente ProductsAdmin', () => {
    beforeEach(() => {
        getProducts.mockResolvedValue(PRODUCTS);
        deleteProduct.mockResolvedValue();
    });

    it('lista los productos de la API y marca los que están en stock crítico', async () => {
        renderWithProviders(<ProductsAdmin />, '/admin/productos');

        const rows = await screen.findAllByRole('row');
        // 8 productos + la fila del encabezado
        expect(rows).toHaveLength(9);
        // Kit Pour Over tiene stock 3 y critico 3
        const kitRow = screen.getByText('Kit Pour Over').closest('tr');
        expect(within(kitRow).getByText('Crítico')).toBeInTheDocument();
    });

    it('al confirmar Eliminar llama a DELETE y saca la fila sin recargar', async () => {
        jest.spyOn(window, 'confirm').mockReturnValue(true);
        renderWithProviders(<ProductsAdmin />, '/admin/productos');

        const termoRow = (await screen.findByText('Termo')).closest('tr');
        await userEvent.click(within(termoRow).getByRole('button', { name: 'Eliminar' }));

        expect(deleteProduct).toHaveBeenCalledWith(8);
        expect(await screen.findByText('Termo fue eliminado')).toBeInTheDocument();
        expect(screen.getAllByRole('row')).toHaveLength(8);
    });

    it('si se cancela la confirmación no se borra nada', async () => {
        jest.spyOn(window, 'confirm').mockReturnValue(false);
        renderWithProviders(<ProductsAdmin />, '/admin/productos');

        const termoRow = (await screen.findByText('Termo')).closest('tr');
        await userEvent.click(within(termoRow).getByRole('button', { name: 'Eliminar' }));

        expect(deleteProduct).not.toHaveBeenCalled();
        expect(screen.getByText('Termo')).toBeInTheDocument();
    });
});
