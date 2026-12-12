import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Cart from './Cart';
import { setStorage, renderWithProviders } from '../testUtils';

// el carrito vive en el contexto y en localStorage, no necesita backend
describe('Componente Cart', () => {
    it('muestra un mensaje cuando el carrito está vacío', () => {
        renderWithProviders(<Cart />, '/carrito');

        expect(screen.getByText('Tu carrito está vacío.')).toBeInTheDocument();
        expect(screen.queryByRole('table')).not.toBeInTheDocument();
    });

    it('calcula el total y lo actualiza al sumar o eliminar productos', async () => {
        setStorage({
            rb_cart: [
                { id: 1, name: 'Café Etiopía', price: 12000, quantity: 2, imageUrl: '/img/cafe-etiopia.jpg' },
                { id: 5, name: 'Té Chai', price: 6900, quantity: 1, imageUrl: '/img/te-chai.jpg' }
            ]
        });
        renderWithProviders(<Cart />, '/carrito');

        // 12000 x 2 + 6900 = 30900
        expect(screen.getByText('Total: $30.900')).toBeInTheDocument();

        await userEvent.click(screen.getByRole('button', { name: 'Sumar Té Chai' }));
        expect(screen.getByText('Total: $37.800')).toBeInTheDocument();

        await userEvent.click(screen.getAllByRole('button', { name: 'Eliminar' })[0]);
        expect(screen.getByText('Total: $13.800')).toBeInTheDocument();
        expect(screen.queryByText('Café Etiopía')).not.toBeInTheDocument();
        expect(JSON.parse(localStorage.getItem('rb_cart'))).toHaveLength(1);
    });
});
