// src/setupTests.js
// Jest corre este archivo antes de cada archivo de pruebas
import '@testing-library/jest-dom';
import { TextEncoder, TextDecoder } from 'util';

// react-router 7 usa TextEncoder y el jsdom que trae Jest 27 no lo tiene
if (!global.TextEncoder) {
    global.TextEncoder = TextEncoder;
    global.TextDecoder = TextDecoder;
}

// cada prueba parte con el localStorage vacio
beforeEach(() => {
    localStorage.clear();
});
