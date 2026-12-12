import { hasErrors, validateLogin, validateCheckout, validateProduct, validateCategory, validateUser } from './validators';

// formularios validos que se van modificando en cada prueba
const checkout = {
    name: 'Pedro',
    lastName: 'Soto',
    email: 'pedro@gmail.com',
    street: 'Los Aromos 123',
    apartment: '',
    region: 'Región Metropolitana',
    commune: 'Ñuñoa',
    notes: ''
};
const productForm = { name: 'Café Brasil', description: '', categoryId: '1', price: '10000', offerPrice: '', stock: '10', criticalStock: '2', imageUrl: '/img/logo.png' };
const userForm = {
    run: '20123456-5',
    name: 'Ana',
    lastName: 'Rojas',
    email: 'ana@gmail.com',
    password: 'cliente123',
    role: 'cliente',
    region: 'Región Metropolitana',
    commune: 'Ñuñoa',
    address: 'Los Crisantemos 450'
};

describe('Reglas de validación de formularios (validators.js)', () => {
    it('hasErrors solo es verdadero si algún campo tiene mensaje', () => {
        expect(hasErrors({})).toBe(false);
        expect(hasErrors({ name: '' })).toBe(false);
        expect(hasErrors({ name: 'El nombre es obligatorio' })).toBe(true);
    });

    it('validateLogin pide correo permitido y contraseña de 6 a 20 caracteres', () => {
        expect(validateLogin('', '')).toEqual({ email: 'El correo es obligatorio', password: 'La contraseña es obligatoria' });
        expect(validateLogin('ana@hotmail.com', '123456').email).toMatch(/duoc/);
        expect(validateLogin('ana@gmail.com', '123')).toHaveProperty('password');
        expect(validateLogin('ana@gmail.com', '123456')).toEqual({});
    });

    it('validateCheckout acepta un formulario completo y marca cada campo que falla', () => {
        expect(validateCheckout(checkout)).toEqual({});

        const errs = validateCheckout({ ...checkout, name: 'P3dro', street: 'Av', region: '', commune: '', apartment: '#$%' });
        expect(Object.keys(errs).sort()).toEqual(['apartment', 'commune', 'name', 'region', 'street']);
    });

    it('validateProduct revisa números enteros, oferta menor al precio y categoría', () => {
        expect(validateProduct(productForm)).toEqual({});
        expect(validateProduct({ ...productForm, price: '-5' }).price).toBe('El precio debe ser un número entero mayor a 0');
        expect(validateProduct({ ...productForm, offerPrice: '10000' }).offerPrice).toBe('La oferta debe ser menor al precio normal');
        expect(validateProduct({ ...productForm, stock: '2.5', categoryId: '' })).toEqual(
            expect.objectContaining({ stock: expect.any(String), categoryId: 'Selecciona una categoría' })
        );
    });

    it('validateCategory exige nombre de 3 a 50 caracteres y una ruta de imagen válida', () => {
        expect(validateCategory({ name: 'Cacao', description: '', imageUrl: '/img/logo.png' })).toEqual({});
        expect(validateCategory({ name: 'Ca', description: '', imageUrl: 'foto sin ruta' })).toEqual({
            name: 'El nombre debe tener entre 3 y 50 caracteres',
            imageUrl: 'Usa una ruta como /img/foto.jpg o un link http'
        });
    });

    it('validateUser revisa el RUN y solo pide contraseña al crear', () => {
        expect(validateUser(userForm, false)).toEqual({});
        expect(validateUser({ ...userForm, run: '20123456-4' }, false).run).toMatch(/dígito verificador/);
        expect(validateUser({ ...userForm, password: '' }, false)).toHaveProperty('password');
        // al editar la contraseña vacia significa "no cambiarla"
        expect(validateUser({ ...userForm, password: '' }, true)).toEqual({});
    });
});
