import { createContext, useContext, useEffect, useState } from 'react';
import * as authService from '../services/authService';
import { TOKEN_KEY, SESSION_KEY } from '../services/api';
import { calcTotal, getFinalPrice } from '../utils/helpers';

// contexto global de la app: carrito de compras y sesion del usuario
const AppContext = createContext(null);

function loadFromStorage(key, initialValue) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : initialValue;
    } catch {
        return initialValue;
    }
}

export function AppProvider({ children }) {
    const [cart, setCart] = useState(() => loadFromStorage('rb_cart', []));
    // la sesion solo es valida si tambien esta el token
    const [user, setUser] = useState(() => (localStorage.getItem(TOKEN_KEY) ? loadFromStorage(SESSION_KEY, null) : null));

    // cada vez que cambia el carrito se guarda en localStorage
    useEffect(() => {
        localStorage.setItem('rb_cart', JSON.stringify(cart));
    }, [cart]);

    // si el backend rechaza el token (vencido o modificado) api.js avisa con este evento
    useEffect(() => {
        const onLogout = () => setUser(null);
        window.addEventListener('rb:logout', onLogout);
        return () => window.removeEventListener('rb:logout', onLogout);
    }, []);

    // al abrir la pagina se confirma con el backend que el token guardado sigue siendo valido
    useEffect(() => {
        if (localStorage.getItem(TOKEN_KEY)) {
            authService
                .getMe()
                .then(me => {
                    setUser(me);
                    localStorage.setItem(SESSION_KEY, JSON.stringify(me));
                })
                .catch(() => {});
        }
    }, []);

    const addToCart = (product, quantity = 1) => {
        setCart(prev => {
            const exists = prev.find(item => item.id === product.id);
            if (exists) {
                return prev.map(item => (item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item));
            }
            const newItem = {
                id: product.id,
                name: product.name,
                price: getFinalPrice(product),
                imageUrl: product.imageUrl,
                quantity: quantity
            };
            return [...prev, newItem];
        });
    };

    const changeQuantity = (id, quantity) => {
        if (quantity < 1) return;
        setCart(prev => prev.map(item => (item.id === id ? { ...item, quantity: quantity } : item)));
    };

    const removeFromCart = id => setCart(prev => prev.filter(item => item.id !== id));

    const clearCart = () => setCart([]);

    // guarda los datos del usuario (nunca la contraseña, el backend no la devuelve)
    const saveSession = data => {
        setUser(data);
        localStorage.setItem(SESSION_KEY, JSON.stringify(data));
    };

    // pide el token al backend; si las credenciales no sirven axios lanza el error y lo muestra el Login
    const login = async (email, password) => {
        const { token, user: logged } = await authService.login(email, password);
        localStorage.setItem(TOKEN_KEY, token);
        saveSession(logged);
        return logged;
    };

    // crea la cuenta y deja la sesion iniciada
    const register = async data => {
        const { token, user: created } = await authService.register(data);
        localStorage.setItem(TOKEN_KEY, token);
        saveSession(created);
        return created;
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(SESSION_KEY);
    };

    const value = {
        cart,
        cartCount: cart.reduce((sum, item) => sum + item.quantity, 0),
        cartTotal: calcTotal(cart),
        addToCart,
        changeQuantity,
        removeFromCart,
        clearCart,
        user,
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        saveSession
    };

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useCart() {
    const ctx = useContext(AppContext);
    if (!ctx) throw new Error('useCart debe usarse dentro de AppProvider');
    return ctx;
}

export function useAuth() {
    const ctx = useContext(AppContext);
    if (!ctx) throw new Error('useAuth debe usarse dentro de AppProvider');
    return ctx;
}
