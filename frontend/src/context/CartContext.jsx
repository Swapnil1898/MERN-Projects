// frontend/src/context/CartContext.jsx
import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from './AuthContext';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems,    setCartItems]    = useState([]);
  const [totalAmount,  setTotalAmount]  = useState(0);
  const [cartCount,    setCartCount]    = useState(0);
  const [loading,      setLoading]      = useState(false);

  const { user, API_URL } = useContext(AuthContext);

  // User login/logout वर cart sync
  useEffect(() => {
    if (user) {
      fetchCart();
    } else {
      // Logout झाल्यावर local cart लोड
      loadLocalCart();
    }
  }, [user]);

  // ── DB Cart (logged in) ──────────────────────
  const fetchCart = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/cart`);
      setCartItems(res.data.data?.items || []);
      setTotalAmount(res.data.totalAmount || 0);
      setCartCount(res.data.data?.items?.length || 0);
    } catch (err) {
      console.error('Cart fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  // ── LocalStorage Cart (not logged in) ───────
  const loadLocalCart = () => {
    try {
      const local = JSON.parse(localStorage.getItem('localCart') || '[]');
      setCartItems(local);
      const total = local.reduce((s, i) => s + i.product.price * i.quantity, 0);
      setTotalAmount(total);
      setCartCount(local.length);
    } catch {
      setCartItems([]);
    }
  };

  const saveLocalCart = (items) => {
    localStorage.setItem('localCart', JSON.stringify(items));
    const total = items.reduce((s, i) => s + i.product.price * i.quantity, 0);
    setCartItems(items);
    setTotalAmount(total);
    setCartCount(items.length);
  };

  // ── Add to Cart ──────────────────────────────
  const addToCart = async (product, quantity = 1) => {
    if (user) {
      // DB cart
      try {
        const res = await axios.post(`${API_URL}/cart/add`, {
          productId: product._id, quantity
        });
        setCartItems(res.data.data?.items || []);
        setTotalAmount(res.data.totalAmount || 0);
        setCartCount(res.data.data?.items?.length || 0);
        return { success: true };
      } catch (err) {
        return { success: false, message: err.response?.data?.message || 'Error' };
      }
    } else {
      // Local cart
      const existing = cartItems.findIndex(i => i.product._id === product._id);
      let updated;
      if (existing > -1) {
        updated = cartItems.map((item, idx) =>
          idx === existing ? { ...item, quantity: item.quantity + quantity } : item
        );
      } else {
        updated = [...cartItems, { product, quantity, _id: Date.now().toString() }];
      }
      saveLocalCart(updated);
      return { success: true };
    }
  };

  // ── Update Quantity ──────────────────────────
  const updateQuantity = async (productId, quantity) => {
    if (quantity < 1) return removeFromCart(productId);

    if (user) {
      try {
        const res = await axios.put(`${API_URL}/cart/update`, { productId, quantity });
        setCartItems(res.data.data?.items || []);
        setTotalAmount(res.data.totalAmount || 0);
      } catch (err) {
        alert(err.response?.data?.message || 'Stock नाही');
      }
    } else {
      const updated = cartItems.map(item =>
        item.product._id === productId ? { ...item, quantity } : item
      );
      saveLocalCart(updated);
    }
  };

  // ── Remove from Cart ─────────────────────────
  const removeFromCart = async (productId) => {
    if (user) {
      try {
        const res = await axios.delete(`${API_URL}/cart/remove/${productId}`);
        setCartItems(res.data.data?.items || []);
        setTotalAmount(res.data.totalAmount || 0);
        setCartCount(res.data.data?.items?.length || 0);
      } catch (err) {
        console.error(err);
      }
    } else {
      const updated = cartItems.filter(i => i.product._id !== productId);
      saveLocalCart(updated);
    }
  };

  // ── Clear Cart ───────────────────────────────
  const clearCart = async () => {
    if (user) {
      await axios.delete(`${API_URL}/cart/clear`);
    } else {
      localStorage.removeItem('localCart');
    }
    setCartItems([]);
    setTotalAmount(0);
    setCartCount(0);
  };

  return (
    <CartContext.Provider value={{
      cartItems, totalAmount, cartCount, loading,
      addToCart, updateQuantity, removeFromCart, clearCart, fetchCart
    }}>
      {children}
    </CartContext.Provider>
  );
};