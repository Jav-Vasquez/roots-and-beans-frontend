import api from './api';
import { getProducts, createProduct, updateProduct, deleteProduct } from './productService';
import { createOrder } from './orderService';
import { login } from './authService';

// se mockea el modulo api completo: asi revisamos que URL y que datos manda cada servicio
jest.mock('./api');

describe('Servicios que llaman a la API REST', () => {
    it('getProducts hace GET /products y devuelve solo los datos', async () => {
        api.get.mockResolvedValue({ data: [{ id: 1 }] });

        const result = await getProducts();

        expect(api.get).toHaveBeenCalledWith('/products', { params: {} });
        expect(result).toEqual([{ id: 1 }]);
    });

    it('getProducts con categoría manda el parámetro categoryId', async () => {
        api.get.mockResolvedValue({ data: [] });

        await getProducts(2);

        expect(api.get).toHaveBeenCalledWith('/products', { params: { categoryId: 2 } });
    });

    it('createProduct, updateProduct y deleteProduct usan POST, PUT y DELETE', async () => {
        api.post.mockResolvedValue({ data: { id: 9 } });
        api.put.mockResolvedValue({ data: { id: 9 } });
        api.delete.mockResolvedValue({});
        const product = { name: 'Café Brasil', price: 10000 };

        await createProduct(product);
        await updateProduct(9, product);
        await deleteProduct(9);

        expect(api.post).toHaveBeenCalledWith('/products', product);
        expect(api.put).toHaveBeenCalledWith('/products/9', product);
        expect(api.delete).toHaveBeenCalledWith('/products/9');
    });

    it('createOrder manda solo id y cantidad de cada producto (el precio lo pone el backend)', async () => {
        api.post.mockResolvedValue({ data: { id: 3, status: 'Pagada' } });
        const cart = [{ id: 1, name: 'Café Etiopía', price: 1, quantity: 2, imageUrl: '/img/x.jpg' }];

        const order = await createOrder({ name: 'Pedro' }, cart);

        expect(api.post).toHaveBeenCalledWith('/orders', { customer: { name: 'Pedro' }, items: [{ productId: 1, quantity: 2 }] });
        expect(order.status).toBe('Pagada');
    });

    it('login quita los espacios del correo antes de enviarlo', async () => {
        api.post.mockResolvedValue({ data: { token: 't', user: { id: 1 } } });

        const result = await login('  ana@gmail.com ', 'cliente123');

        expect(api.post).toHaveBeenCalledWith('/auth/login', { email: 'ana@gmail.com', password: 'cliente123' });
        expect(result.token).toBe('t');
    });
});
