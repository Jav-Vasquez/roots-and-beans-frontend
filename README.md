# Roots & Beans - Examen Final Transversal (Frontend React)

Tienda online de café de especialidad y té orgánico de comercio justo. Para el examen conectamos el frontend de la EP2 con nuestra API en Spring Boot: ahora los productos, categorías, usuarios y órdenes vienen del backend con Axios, el inicio de sesión usa un token JWT y las rutas privadas están protegidas por sesión y por rol. También pasamos las pruebas de Jasmine/Karma a **Jest**.

Hecho con **Create React App**, **React 19**, **React Bootstrap**, **React Router 7**, **Axios**, **React Hook Form** y **Jest + Testing Library**.

El backend está en el repositorio `roots-and-beans-backend`.

## Integrantes

- Carlos Salfate - backend Spring Boot, rutas, integración con Axios y Git
- Vicente Quilaleo - componentes, React-Bootstrap y formularios
- Javier Vasquez - pruebas unitarias con Jest

## Cómo levantarlo

1. Levantar primero el backend (`mvn spring-boot:run` en el repo del backend). Queda en `http://localhost:8080/api`.
2. En este proyecto:

```bash
npm install
npm start
```

La tienda se abre en `http://localhost:3000`.

Si el backend está en otra dirección se puede crear un archivo `.env` con:

```
REACT_APP_API_URL=http://localhost:8080/api
```

## Pruebas unitarias (Jest)

```bash
npm test            # modo interactivo (se queda mirando los cambios)
npm run test:ci     # corre todas una vez
npm run coverage    # igual que test:ci pero con reporte de cobertura en coverage/
```

- **71 pruebas en 18 archivos**, todas al lado del archivo que prueban (`*.test.js` / `*.test.jsx`)
- Los servicios se reemplazan con `jest.mock(...)`, así las pruebas no necesitan el backend encendido
- `api.test.js` prueba los interceptores de Axios cambiando el `adapter` por una función falsa
- `testUtils.js` tiene `renderWithProviders` (router en memoria + contexto), `loginAs` y los datos de prueba

| Archivo | Qué prueba |
| --- | --- |
| `utils/helpers.test.js` | precios, total del carrito, correos permitidos, nombres y RUN con módulo 11 |
| `utils/validators.test.js` | reglas de los formularios de login, checkout, producto, categoría y usuario |
| `services/api.test.js` | token en el header, cierre de sesión con 401 y mensajes de error |
| `services/services.test.js` | URL y método HTTP de cada servicio (GET, POST, PUT, DELETE) |
| `hooks/useFetch.test.js` | estado de carga, datos y error del hook |
| `context/AppContext.test.jsx` | login, logout y cierre de sesión cuando el token vence |
| `components/routes/ProtectedRoute.test.jsx` | bloqueo sin sesión y por rol |
| `components/**` | ProductCard, ProductGrid, Filters y CartTable con props y eventos |
| `pages/**` | Products, Login, Checkout, Cart, Contact, ProductForm y ProductsAdmin |

## Usuarios de prueba (los crea el backend)

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | admin@duoc.cl | admin123 |
| Cliente | ana.rojas@gmail.com | cliente123 |

## Sesión y rutas protegidas

- Al iniciar sesión el backend devuelve `{ token, user }`. El token queda en `localStorage` (`rb_token`) y los datos del usuario en `rb_session` (nunca la contraseña).
- `services/api.js` agrega `Authorization: Bearer <token>` a cada petición. Si el backend responde 401 se borra la sesión.
- `components/routes/ProtectedRoute.jsx`: sin sesión manda a `/login` (y después vuelve a la página que se quería ver); con otro rol manda a `/sin-permiso`.
- Rutas privadas: `/checkout`, `/mis-compras`, `/compra/...` (cualquier usuario con sesión) y todo `/admin` (solo administrador).
- Esto es solo la parte visual: la regla real está en Spring Security, que responde 401 o 403 aunque alguien se salte el frontend.

## Estructura del proyecto

```
src/
├─ app/routes.js             rutas de la tienda y del admin (públicas y protegidas)
├─ services/                 api.js (instancia de Axios) y un servicio por recurso
├─ hooks/useFetch.js         carga de datos con useState + useEffect
├─ context/AppContext.js     carrito y sesión del usuario (useCart, useAuth)
├─ components/
│  ├─ routes/                ProtectedRoute
│  ├─ layout/                StoreLayout (tienda) y AdminLayout (panel)
│  ├─ common/                Loading
│  ├─ products/ cart/ orders/ admin/
├─ pages/                    una página por vista (+ sus pruebas)
│  └─ admin/                 vistas del panel de administrador
├─ utils/
│  ├─ helpers.js             precios, correos, nombres y RUN
│  └─ validators.js          reglas de validación de cada formulario
├─ data/                     regiones/comunas y blogs (contenido fijo)
├─ testUtils.js              helpers y datos para las pruebas
└─ setupTests.js             jest-dom y limpieza del localStorage
```

## Ramas

- `main`: versión estable; recibe los cambios por pull request desde `develop`
- `develop`: integración de las ramas de trabajo
- `feature/axios-servicios` (Carlos): instancia de Axios, servicios y páginas conectadas a la API
- `feature/rutas-protegidas` (Carlos): login con JWT, ProtectedRoute y Mis compras
- `feature/formularios` (Vicente): autocomplete, placeholders y validaciones
- `feature/jest` (Javier): migración de Karma a Jest y pruebas nuevas
