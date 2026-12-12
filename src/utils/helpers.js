// funciones pequeñas que se usan en varios componentes

export function formatPrice(value) {
    return '$' + Number(value).toLocaleString('es-CL');
}

// si el producto esta en oferta se cobra el precio de oferta
export function getFinalPrice(product) {
    return product.offerPrice ? product.offerPrice : product.price;
}

export function calcTotal(items) {
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

// solo se aceptan correos duoc, profesor duoc y gmail (la misma regla de la EP1)
export function isValidEmail(email) {
    return /^[^\s@]+@(duoc\.cl|profesor\.duoc\.cl|gmail\.com)$/i.test(email.trim());
}

// nombres y apellidos: solo letras (con tildes), espacios, apostrofe o guion, entre 2 y 50 caracteres
export function isValidName(text) {
    return /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' -]{2,50}$/.test(text.trim());
}

// deja el RUN como 12345678-K: sin puntos, con guion y la K en mayuscula
export function normalizeRun(run) {
    const clean = run.replace(/[.-]/g, '').trim().toUpperCase();
    if (clean.length < 2) return clean;
    return `${clean.slice(0, -1)}-${clean.slice(-1)}`;
}

// valida el RUN con el digito verificador (modulo 11), igual que en el backend
export function isValidRun(run) {
    const value = normalizeRun(run);
    if (!/^\d{7,8}-[\dK]$/.test(value)) return false;

    const [body, dv] = value.split('-');
    let sum = 0;
    let factor = 2;
    for (let i = body.length - 1; i >= 0; i--) {
        sum += Number(body[i]) * factor;
        factor = factor === 7 ? 2 : factor + 1;
    }
    const result = 11 - (sum % 11);
    const expected = result === 11 ? '0' : result === 10 ? 'K' : String(result);
    return dv === expected;
}
