import { formatPrice, getFinalPrice, calcTotal, isValidEmail, isValidName, normalizeRun, isValidRun } from './helpers';

describe('Funciones de helpers.js', () => {
    it('formatPrice deja el precio con signo peso y separador de miles', () => {
        expect(formatPrice(12000)).toBe('$12.000');
        expect(formatPrice(0)).toBe('$0');
    });

    it('getFinalPrice usa el precio de oferta solo cuando existe y calcTotal suma precio x cantidad', () => {
        expect(getFinalPrice({ price: 8500, offerPrice: 6900 })).toBe(6900);
        expect(getFinalPrice({ price: 12000, offerPrice: null })).toBe(12000);

        const items = [
            { price: 1000, quantity: 3 },
            { price: 4000, quantity: 1 }
        ];
        expect(calcTotal(items)).toBe(7000);
        expect(calcTotal([])).toBe(0);
    });

    it('isValidEmail solo acepta correos duoc, profesor duoc y gmail', () => {
        expect(isValidEmail('ana@duoc.cl')).toBe(true);
        expect(isValidEmail('profe@profesor.duoc.cl')).toBe(true);
        expect(isValidEmail('ana@gmail.com')).toBe(true);
        expect(isValidEmail('ana@hotmail.com')).toBe(false);
        expect(isValidEmail('sin-arroba.cl')).toBe(false);
    });
});

describe('Validación de nombres y RUN (helpers.js)', () => {
    it('isValidName acepta letras con tilde y rechaza números o textos muy cortos', () => {
        expect(isValidName('María José')).toBe(true);
        expect(isValidName("O'Higgins")).toBe(true);
        expect(isValidName('Ana123')).toBe(false);
        expect(isValidName('A')).toBe(false);
    });

    it('normalizeRun saca los puntos y deja el guion antes del dígito verificador', () => {
        expect(normalizeRun('20.123.456-5')).toBe('20123456-5');
        expect(normalizeRun('12345678k')).toBe('12345678-K');
    });

    it('isValidRun calcula el dígito verificador con módulo 11', () => {
        expect(isValidRun('20.123.456-5')).toBe(true);
        expect(isValidRun('11111111-1')).toBe(true);
        expect(isValidRun('20123456-4')).toBe(false);
        expect(isValidRun('123')).toBe(false);
    });
});
