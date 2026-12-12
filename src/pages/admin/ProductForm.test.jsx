import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Routes, Route } from 'react-router-dom';
import ProductForm from './ProductForm';
import { createProduct, updateProduct, getProduct } from '../../services/productService';
import { getCategories } from '../../services/categoryService';
import { renderWithProviders, CATEGORIES, PRODUCTS } from '../../testUtils';

jest.mock('../../services/productService');
jest.mock('../../services/categoryService');

function renderForm(route) {
    return renderWithProviders(
        <Routes>
            <Route path="/admin/productos/nuevo" element={<ProductForm />} />
            <Route path="/admin/productos/:id/editar" element={<ProductForm />} />
            <Route path="/admin/productos" element={<h1>Lista de productos</h1>} />
        </Routes>,
        route
    );
}

describe('Componente ProductForm (admin)', () => {
    beforeEach(() => {
        getCategories.mockResolvedValue(CATEGORIES);
    });

    it('no envía el producto si faltan datos', async () => {
        renderForm('/admin/productos/nuevo');
        await userEvent.click(await screen.findByRole('button', { name: 'Guardar' }));

        expect(screen.getByText('El nombre es obligatorio')).toBeInTheDocument();
        expect(screen.getByText('El precio es obligatorio')).toBeInTheDocument();
        // "Selecciona una categoría" tambien es la primera opcion del select, por eso se revisa la clase
        expect(screen.getByLabelText('Categoría')).toHaveClass('is-invalid');
        expect(createProduct).not.toHaveBeenCalled();
    });

    it('no deja guardar una oferta mayor o igual al precio normal', async () => {
        renderForm('/admin/productos/nuevo');
        await userEvent.type(await screen.findByLabelText('Precio'), '10000');
        await userEvent.type(screen.getByLabelText('Precio oferta (opcional)'), '12000');
        await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));

        expect(screen.getByText('La oferta debe ser menor al precio normal')).toBeInTheDocument();
        expect(createProduct).not.toHaveBeenCalled();
    });

    it('crea el producto con POST mandando números y vuelve a la lista', async () => {
        createProduct.mockResolvedValue({ id: 9, name: 'Café Brasil' });
        renderForm('/admin/productos/nuevo');

        await userEvent.type(await screen.findByLabelText('Nombre'), 'Café Brasil');
        await userEvent.selectOptions(screen.getByLabelText('Categoría'), 'Café');
        await userEvent.type(screen.getByLabelText('Precio'), '10000');
        await userEvent.type(screen.getByLabelText('Stock'), '12');
        await userEvent.type(screen.getByLabelText('Stock crítico'), '3');
        await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));

        expect(await screen.findByText('Lista de productos')).toBeInTheDocument();
        expect(createProduct).toHaveBeenCalledWith(
            expect.objectContaining({ name: 'Café Brasil', categoryId: 1, price: 10000, offerPrice: null, stock: 12, criticalStock: 3 })
        );
    });

    it('al editar carga el producto desde la API y guarda con PUT', async () => {
        getProduct.mockResolvedValue(PRODUCTS[0]);
        updateProduct.mockResolvedValue({ ...PRODUCTS[0], stock: 30 });
        renderForm('/admin/productos/1/editar');

        const stock = await screen.findByLabelText('Stock');
        expect(screen.getByLabelText('Nombre')).toHaveValue('Café Etiopía');
        expect(getProduct).toHaveBeenCalledWith('1');

        await userEvent.clear(stock);
        await userEvent.type(stock, '30');
        await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));

        await screen.findByText('Lista de productos');
        expect(updateProduct).toHaveBeenCalledWith('1', expect.objectContaining({ stock: 30, price: 12000 }));
    });
});
