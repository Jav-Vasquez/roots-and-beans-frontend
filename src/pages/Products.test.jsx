import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Products from './Products';
import { getProducts } from '../services/productService';
import { getCategories } from '../services/categoryService';
import { renderWithProviders, PRODUCTS, CATEGORIES } from '../testUtils';

// se reemplazan los servicios por funciones falsas: la prueba no necesita el backend encendido
jest.mock('../services/productService');
jest.mock('../services/categoryService');

describe('Componente Products', () => {
    beforeEach(() => {
        getProducts.mockResolvedValue(PRODUCTS);
        getCategories.mockResolvedValue(CATEGORIES);
    });

    it('muestra el título y el spinner mientras llega la respuesta de la API', async () => {
        renderWithProviders(<Products />, '/productos');

        expect(screen.getByRole('heading', { name: /catálogo de productos/i })).toBeInTheDocument();
        expect(screen.getByRole('status')).toBeInTheDocument();
        // cuando la promesa se resuelve el spinner desaparece
        await screen.findByText('Café Etiopía');
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it('pide productos y categorías una sola vez y renderiza una tarjeta por producto', async () => {
        renderWithProviders(<Products />, '/productos');

        const buttons = await screen.findAllByRole('button', { name: /agregar .* al carrito/i });
        expect(buttons).toHaveLength(8);
        expect(getProducts).toHaveBeenCalledTimes(1);
        expect(getCategories).toHaveBeenCalledTimes(1);
    });

    it('filtra por categoría y por el texto del buscador', async () => {
        renderWithProviders(<Products />, '/productos');
        await screen.findByText('Café Etiopía');

        await userEvent.click(screen.getByRole('button', { name: 'Té' }));
        expect(screen.getAllByRole('img')).toHaveLength(2);

        await userEvent.click(screen.getByRole('button', { name: /todos/i }));
        await userEvent.type(screen.getByLabelText('Buscar producto'), 'café');
        expect(screen.getAllByRole('img')).toHaveLength(3);
        expect(screen.queryByText('Termo')).not.toBeInTheDocument();
    });

    it('al hacer clic en Agregar el producto queda en el carrito con su precio de oferta', async () => {
        renderWithProviders(<Products />, '/productos');

        await userEvent.click(await screen.findByRole('button', { name: /agregar termo al carrito/i }));

        const cart = JSON.parse(localStorage.getItem('rb_cart'));
        expect(cart).toHaveLength(1);
        expect(cart[0]).toEqual(expect.objectContaining({ name: 'Termo', price: 7500, quantity: 1 }));
    });

    it('si el backend no responde muestra el mensaje de error', async () => {
        // error como el que arma axios cuando no hay respuesta del servidor
        getProducts.mockRejectedValue({ request: {} });
        renderWithProviders(<Products />, '/productos');

        expect(await screen.findByText(/no pudimos conectar con el servidor/i)).toBeInTheDocument();
        expect(screen.queryAllByRole('img')).toHaveLength(0);
    });
});
