import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Login from './components/Login';
import Register from './components/Register';
import ProductList from './components/ProductList';
import ProductForm from './components/ProductForm';
import ProductDetail from './components/ProductDetail';
import CartPage from './components/CartPage';
import CheckoutPage from './components/CheckoutPage';
import './App.css';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = React.useContext(AuthContext);
  if (loading) return <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:'60vh' }}><div style={{ width:48, height:48, border:'4px solid #e5e7eb', borderTop:'4px solid #4f46e5', borderRadius:'50%', animation:'spin 1s linear infinite' }} /></div>;
  return user ? children : <Navigate to="/login" />;
};

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="App">
            <Navbar />
            <main className="main-content">
              <Routes>
                <Route path="/"                 element={<ProductList />} />
                <Route path="/login"            element={<Login />} />
                <Route path="/register"         element={<Register />} />
                <Route path="/product/:id"      element={<ProductDetail />} />
                <Route path="/cart"             element={<CartPage />} />
                <Route path="/checkout"         element={<CheckoutPage />} />
                <Route path="/add-product"      element={<ProtectedRoute><ProductForm /></ProtectedRoute>} />
                <Route path="/edit-product/:id" element={<ProtectedRoute><ProductForm /></ProtectedRoute>} />
                <Route path="*"                 element={<Navigate to="/" />} />
              </Routes>
            </main>
            <footer style={{ background:'#1f2937', color:'white', textAlign:'center', padding:'18px', marginTop:40 }}>
              <p>© 2026 Product Management System — Built with MERN Stack ❤️</p>
            </footer>
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}