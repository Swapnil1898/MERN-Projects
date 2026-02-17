// frontend/src/components/Navbar.jsx
import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';

const Navbar = () => {
  const { user, logout }          = useContext(AuthContext);
  const { cartCount, totalAmount } = useContext(CartContext);
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <nav style={S.nav}>
      <div style={S.inner}>

        {/* Brand */}
        <Link to="/" style={S.brand}>
          <span style={{ fontSize:26 }}>📦</span>
          <span>Product Manager</span>
        </Link>

        {/* Right side */}
        <div style={S.right}>
          <Link to="/" style={S.navLink}>🏠 Home</Link>

          {user && <Link to="/add-product" style={S.navLink}>➕ Add Product</Link>}

          {/* 🛒 Cart Icon with badge */}
          <Link to="/cart" style={S.cartBtn}>
            <span style={{ fontSize:20 }}>🛒</span>
            <div style={S.cartText}>
              <span style={{ fontSize:11, opacity:.85 }}>My Cart</span>
              <span style={{ fontSize:13, fontWeight:700 }}>
                ₹{totalAmount.toLocaleString('en-IN')}
              </span>
            </div>
            {cartCount > 0 && (
              <span style={S.badge}>{cartCount}</span>
            )}
          </Link>

          {user ? (
            <div style={S.userGroup}>
              <span style={S.userName}>👤 {user.name}</span>
              <button onClick={handleLogout} style={S.logoutBtn}>Logout</button>
            </div>
          ) : (
            <>
              <Link to="/login"    style={S.navLink}>Login</Link>
              <Link to="/register" style={S.registerBtn}>Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

const S = {
  nav:         { background:'linear-gradient(135deg,#4f46e5,#4338ca)', color:'white', padding:'0 24px', boxShadow:'0 4px 12px rgba(0,0,0,.15)', position:'sticky', top:0, zIndex:100 },
  inner:       { maxWidth:1400, margin:'0 auto', display:'flex', justifyContent:'space-between', alignItems:'center', height:64 },
  brand:       { display:'flex', alignItems:'center', gap:10, color:'white', textDecoration:'none', fontSize:20, fontWeight:700 },
  right:       { display:'flex', alignItems:'center', gap:8 },
  navLink:     { color:'rgba(255,255,255,.9)', textDecoration:'none', padding:'6px 12px', borderRadius:8, fontSize:14, fontWeight:500 },

  // Cart button — Amazon style
  cartBtn:     { position:'relative', display:'flex', alignItems:'center', gap:8, color:'white', textDecoration:'none', background:'rgba(255,255,255,.15)', border:'1px solid rgba(255,255,255,.3)', padding:'6px 14px', borderRadius:8, cursor:'pointer' },
  cartText:    { display:'flex', flexDirection:'column', lineHeight:1.2 },
  badge:       { position:'absolute', top:-6, right:-6, background:'#f97316', color:'white', borderRadius:'50%', width:20, height:20, display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:800 },

  userGroup:   { display:'flex', alignItems:'center', gap:10 },
  userName:    { fontSize:14, fontWeight:500 },
  logoutBtn:   { background:'rgba(255,255,255,.2)', color:'white', border:'1px solid white', padding:'6px 14px', borderRadius:8, cursor:'pointer', fontSize:13 },
  registerBtn: { background:'white', color:'#4f46e5', textDecoration:'none', padding:'6px 14px', borderRadius:8, fontSize:14, fontWeight:700 },
};

export default Navbar;