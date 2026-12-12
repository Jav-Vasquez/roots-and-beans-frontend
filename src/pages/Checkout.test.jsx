import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Routes, Route } from 'react-router-dom';
import Checkout from './Checkout';
import { createOrder } from '../services/orderService';
import { getMe } from '../services/authService';
import { setStorage, loginAs, renderWithProviders, ANA } from '../testUtils';

jest.mock('../services/orderService');
jest.mock('../services/authService');

const CART = [{ id: 1, name: 'Café Etiopía', price: 12000, quantity: 1, imageUrl: '/img/cafe-etiopia.jpg' }];

function renderCheckout() {
    return renderWithProviders(
        <Routes>
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/compra/exitosa/:id" element={<h1>Compra exitosa</h1>} />
            <Route path="/compra/error/:id" element={<h1>Pago rechazado</h1>} />
        </Routes>,
        '/checkout'
    );
}

async function fillForm() {
    await userEvent.type(screen.getByLabelText('Nombre*'), 'Pedro');
    await userEvent.type(screen.getByLabelText('Apellidos*'), 'Soto');
    await userEvent.type(screen.getByLabelText('Correo*'), 'pedro@gmail.com');
    await userEvent.type(screen.getByLabelText('Calle*'), 'Los Aromos 123');
    await userEvent.selectOptions(screen.getByLabelText('Región*'), 'Región Metropolitana');
    await userEvent.selectOptions(screen.getByLabelText('Comuna*'), 'Ñuñoa');
}

describe('Componente Checkout', () => {
    beforeEach(() => {
        setStorage({ rb_cart: CART });
        getMe.mockResolvedValue(ANA);
    });

    it('muestra los errores de los campos obligatorios y no llama a la API', async () => {
        renderCheckout();

        await userEvent.click(screen.getByRole('button', { name: /pagar ahora/i }));

        expect(screen.getByText('El nombre es obligatorio')).toBeInTheDocument();
        expect(screen.getByText('La calle es obligatoria')).toBeInTheDocument();
        expect(screen.getByLabelText('Nombre*')).toHaveClass('is-invalid');
        expect(screen.getByLabelText('Región*')).toHaveClass('is-invalid');
        expect(createOrder).not.toHaveBeenCalled();
    });

    it('si el usuario inició sesión completa sus datos automáticamente', async () => {
        loginAs(ANA);
        renderCheckout();

        expect(screen.getByLabelText('Nombre*')).toHaveValue('Ana');
        expect(screen.getByLabelText('Correo*')).toHaveValue('ana.rojas@gmail.com');
        expect(screen.getByLabelText('Calle*')).toHaveValue('Los Crisantemos 450');
        expect(screen.getByLabelText('Comuna*')).toHaveValue('Ñuñoa');
        expect(screen.getByText('Total a pagar: $12.000')).toBeInTheDocument();
        // el contexto confirma el token con GET /auth/me al montar
        await screen.findByLabelText('Nombre*');
        expect(getMe).toHaveBeenCalled();
    });

    it('con datos válidos envía la orden, vacía el carrito y pasa a la compra exitosa', async () => {
        createOrder.mockResolvedValue({ id: 10, number: 1010, status: 'Pagada', total: 12000 });
        renderCheckout();

        await fillForm();
        await userEvent.click(screen.getByRole('button', { name: /pagar ahora/i }));

        expect(await screen.findByRole('heading', { name: 'Compra exitosa' })).toBeInTheDocument();
        // se revisa con qué datos se llamó al servicio
        const [customer, cart] = createOrder.mock.calls[0];
        expect(customer).toEqual(expect.objectContaining({ name: 'Pedro', email: 'pedro@gmail.com', commune: 'Ñuñoa' }));
        expect(cart).toEqual(CART);
        expect(JSON.parse(localStorage.getItem('rb_cart'))).toHaveLength(0);
    });

    it('si el backend rechaza el pago va a la página de error y mantiene el carrito', async () => {
        createOrder.mockResolvedValue({ id: 11, number: 1011, status: 'Rechazada', total: 120000 });
        renderCheckout();

        await fillForm();
        await userEvent.click(screen.getByRole('button', { name: /pagar ahora/i }));

        expect(await screen.findByRole('heading', { name: 'Pago rechazado' })).toBeInTheDocument();
        expect(JSON.parse(localStorage.getItem('rb_cart'))).toHaveLength(1);
    });

    it('si no hay stock muestra el mensaje que manda el backend', async () => {
        createOrder.mockRejectedValue({ response: { status: 400, data: { message: 'No hay stock suficiente de Café Etiopía (quedan 0)' } } });
        renderCheckout();

        await fillForm();
        await userEvent.click(screen.getByRole('button', { name: /pagar ahora/i }));

        expect(await screen.findByText('No hay stock suficiente de Café Etiopía (quedan 0)')).toBeInTheDocument();
    });
});
