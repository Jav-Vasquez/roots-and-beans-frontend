// src/testUtils.js
// funciones y datos de prueba que se repiten en varios archivos .test.jsx
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from './context/AppContext';

// guarda valores en el localStorage de jsdom (los objetos se pasan a JSON)
export function setStorage(values = {}) {
    Object.entries(values).forEach(([key, value]) => {
        localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
    });
}

// simula que el usuario ya inicio sesion: token + datos del usuario
export function loginAs(user) {
    setStorage({ rb_token: 'token-de-prueba', rb_session: user });
}

// monta el componente con el router en memoria y el contexto de la app
// route puede ser un texto ('/login') o un objeto ({ pathname, state })
export function renderWithProviders(ui, route = '/') {
    return render(
        <MemoryRouter initialEntries={[route]}>
            <AppProvider>{ui}</AppProvider>
        </MemoryRouter>
    );
}

// mismos datos que carga el DataLoader del backend
export const CATEGORIES = [
    { id: 1, name: 'Café', description: 'Granos de origen', imageUrl: '/img/cafe-etiopia.jpg', productCount: 3 },
    { id: 2, name: 'Té', description: 'Hojas y mezclas', imageUrl: '/img/te-sencha.jpg', productCount: 2 },
    { id: 3, name: 'Accesorios', description: 'Para preparar en casa', imageUrl: '/img/termo.jpg', productCount: 3 }
];

const product = (id, name, categoryId, category, price, offerPrice, stock, criticalStock, imageUrl) => ({
    id,
    name,
    description: `Descripción de ${name}`,
    categoryId,
    category,
    price,
    offerPrice,
    stock,
    criticalStock,
    imageUrl
});

export const PRODUCTS = [
    product(1, 'Café Etiopía', 1, 'Café', 12000, null, 20, 5, '/img/cafe-etiopia.jpg'),
    product(2, 'Café Huila', 1, 'Café', 11000, null, 15, 5, '/img/cafe-huila.jpg'),
    product(3, 'Café Perú', 1, 'Café', 11500, 9900, 12, 5, '/img/cafe-peru.jpg'),
    product(4, 'Té Sencha', 2, 'Té', 8000, null, 18, 5, '/img/te-sencha.jpg'),
    product(5, 'Té Chai', 2, 'Té', 8500, 6900, 10, 4, '/img/te-chai.jpg'),
    product(6, 'Prensa Francesa', 3, 'Accesorios', 15000, null, 6, 3, '/img/prensa-francesa.jpg'),
    product(7, 'Kit Pour Over', 3, 'Accesorios', 18000, null, 3, 3, '/img/kit-pour-over.jpg'),
    product(8, 'Termo', 3, 'Accesorios', 9000, 7500, 25, 5, '/img/termo.jpg')
];

export const ANA = {
    id: 2,
    run: '20123456-5',
    name: 'Ana',
    lastName: 'Rojas',
    email: 'ana.rojas@gmail.com',
    role: 'cliente',
    region: 'Región Metropolitana',
    commune: 'Ñuñoa',
    address: 'Los Crisantemos 450'
};

export const ADMIN = {
    id: 1,
    run: '11111111-1',
    name: 'Admin',
    lastName: 'Roots & Beans',
    email: 'admin@duoc.cl',
    role: 'admin',
    region: 'Región Metropolitana',
    commune: 'Santiago',
    address: 'Av. Siempre Viva 123'
};
