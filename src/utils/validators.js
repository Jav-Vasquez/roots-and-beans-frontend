// src/utils/validators.js
// reglas de validacion de los formularios. Cada funcion recibe los datos del formulario
// y devuelve un objeto { campo: 'mensaje de error' } solo con los campos que tienen problemas.
// El backend vuelve a validar lo mismo con @Valid, porque desde el navegador se pueden saltar estas reglas.
import { isValidEmail, isValidName, isValidRun } from './helpers';

export function hasErrors(errors) {
    return Object.values(errors).some(Boolean);
}

export function validateLogin(email, password) {
    const errs = {};
    if (!email.trim()) errs.email = 'El correo es obligatorio';
    else if (!isValidEmail(email)) errs.email = 'Usa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com';

    if (!password) errs.password = 'La contraseña es obligatoria';
    else if (password.length < 6 || password.length > 20) errs.password = 'La contraseña tiene entre 6 y 20 caracteres';
    return errs;
}

export function validateCheckout(form) {
    const errs = {};
    if (!form.name.trim()) errs.name = 'El nombre es obligatorio';
    else if (!isValidName(form.name)) errs.name = 'El nombre solo puede tener letras (2 a 50)';

    if (!form.lastName.trim()) errs.lastName = 'Los apellidos son obligatorios';
    else if (!isValidName(form.lastName)) errs.lastName = 'Los apellidos solo pueden tener letras (2 a 50)';

    if (!form.email.trim()) errs.email = 'El correo es obligatorio';
    else if (!isValidEmail(form.email)) errs.email = 'Ingresa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com';

    if (!form.street.trim()) errs.street = 'La calle es obligatoria';
    else if (form.street.trim().length < 5) errs.street = 'Escribe la calle y el número';

    if (form.apartment && !/^[A-Za-z0-9 -]{1,10}$/.test(form.apartment.trim())) errs.apartment = 'Máximo 10 letras o números';
    if (!form.region) errs.region = 'Selecciona una región';
    if (!form.commune) errs.commune = 'Selecciona una comuna';
    if (form.notes.length > 300) errs.notes = 'Máximo 300 caracteres';
    return errs;
}

// los numeros llegan como texto desde los inputs, por eso se revisan con Number()
export function validateProduct(form) {
    const errs = {};
    const price = Number(form.price);
    const stock = Number(form.stock);
    const criticalStock = Number(form.criticalStock);

    if (!form.name.trim()) errs.name = 'El nombre es obligatorio';
    else if (form.name.trim().length < 3 || form.name.trim().length > 80) errs.name = 'El nombre debe tener entre 3 y 80 caracteres';

    if (form.description.length > 500) errs.description = 'La descripción puede tener hasta 500 caracteres';

    if (form.price === '') errs.price = 'El precio es obligatorio';
    else if (!Number.isInteger(price) || price <= 0) errs.price = 'El precio debe ser un número entero mayor a 0';

    if (form.offerPrice !== '') {
        const offer = Number(form.offerPrice);
        if (!Number.isInteger(offer) || offer <= 0) errs.offerPrice = 'La oferta debe ser un número entero mayor a 0';
        else if (offer >= price) errs.offerPrice = 'La oferta debe ser menor al precio normal';
    }

    if (form.stock === '') errs.stock = 'El stock es obligatorio';
    else if (!Number.isInteger(stock) || stock < 0) errs.stock = 'El stock debe ser un número entero desde 0';

    if (form.criticalStock === '') errs.criticalStock = 'El stock crítico es obligatorio';
    else if (!Number.isInteger(criticalStock) || criticalStock < 0) errs.criticalStock = 'El stock crítico debe ser un número entero desde 0';

    if (form.imageUrl && !/^(\/|https?:\/\/)\S+$/.test(form.imageUrl.trim())) errs.imageUrl = 'Usa una ruta como /img/foto.jpg o un link http';
    if (!form.categoryId) errs.categoryId = 'Selecciona una categoría';
    return errs;
}

export function validateCategory(form) {
    const errs = {};
    if (!form.name.trim()) errs.name = 'El nombre es obligatorio';
    else if (form.name.trim().length < 3 || form.name.trim().length > 50) errs.name = 'El nombre debe tener entre 3 y 50 caracteres';
    if (form.description.length > 300) errs.description = 'La descripción puede tener hasta 300 caracteres';
    if (form.imageUrl && !/^(\/|https?:\/\/)\S+$/.test(form.imageUrl.trim())) errs.imageUrl = 'Usa una ruta como /img/foto.jpg o un link http';
    return errs;
}

// isEdit: al editar la clave puede quedar vacia (se mantiene la anterior)
export function validateUser(form, isEdit) {
    const errs = {};
    if (!form.run.trim()) errs.run = 'El RUN es obligatorio';
    else if (!isValidRun(form.run)) errs.run = 'El RUN no es válido, revisa el dígito verificador';

    if (!form.name.trim()) errs.name = 'El nombre es obligatorio';
    else if (!isValidName(form.name)) errs.name = 'El nombre solo puede tener letras (2 a 50)';

    if (!form.lastName.trim()) errs.lastName = 'Los apellidos son obligatorios';
    else if (!isValidName(form.lastName)) errs.lastName = 'Los apellidos solo pueden tener letras (2 a 50)';

    if (!form.email.trim()) errs.email = 'El correo es obligatorio';
    else if (!isValidEmail(form.email)) errs.email = 'Usa un correo @duoc.cl, @profesor.duoc.cl o @gmail.com';

    if (!isEdit && !form.password) errs.password = 'La contraseña es obligatoria';
    else if (form.password && (form.password.length < 6 || form.password.length > 20)) errs.password = 'La contraseña debe tener entre 6 y 20 caracteres';

    if (!form.role) errs.role = 'Selecciona un rol';
    if (!form.region) errs.region = 'Selecciona una región';
    if (!form.commune) errs.commune = 'Selecciona una comuna';
    if (!form.address.trim()) errs.address = 'La dirección es obligatoria';
    return errs;
}
