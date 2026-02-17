// frontend/src/components/CartPage.jsx
import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';

const CartPage = () => {
  const { cartItems, totalAmount, updateQuantity, removeFromCart, clearCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const imgUrl = (src) => {
    if (!src) return 'https://via.placeholder.com/100x100?text=img';
    return src.startsWith('http') ? src : `http://localhost:5000${src}`;
  };

  const deliveryCharge = totalAmount >= 499 ? 0 : 49;
  const tax            = Math.round(totalAmount * 0.05);
  const grandTotal     = totalAmount + deliveryCharge + tax;

  if (cartItems.length === 0) return (
    <div style={S.empty}>
      <div style={{ fontSize:80 }}>🛒</div>
      <h2 style={{ marginBottom:8 }}>Your cart is empty!</h2>
      <p style={{ color:'#6b7280', marginBottom:24 }}>Products add करा आणि मग इथे येऊन checkout करा.</p>
      <button style={S.shopBtn} onClick={() => navigate('/')}>🛍️ Shop Now</button>
    </div>
  );

  return (
    <div style={S.page}>
      <h1 style={S.title}>🛒 Shopping Cart
        <span style={S.itemCount}> ({cartItems.length} item{cartItems.length !== 1 ? 's' : ''})</span>
      </h1>

      <div style={S.layout}>
        {/* LEFT — Cart Items */}
        <div style={S.itemsCol}>
          {cartItems.map((item) => {
            const product  = item.product;
            const subtotal = product.price * item.quantity;

            return (
              <div key={item._id || product._id} style={S.itemCard}>
                {/* Image */}
                <img
                  src={imgUrl(product.images?.[0])}
                  alt={product.name}
                  style={S.itemImg}
                  onError={e => { e.target.src='https://via.placeholder.com/100?text=img'; }}
                  onClick={() => navigate(`/product/${product._id}`)}
                />

                {/* Info */}
                <div style={S.itemInfo}>
                  <p style={S.catLabel}>{product.category}</p>
                  <h3 style={S.itemName} onClick={() => navigate(`/product/${product._id}`)}>
                    {product.name}
                  </h3>
                  <p style={{ color:'#16a34a', fontSize:13 }}>✅ In Stock ({product.stock} available)</p>

                  {/* Qty + Price row */}
                  <div style={S.qtyPriceRow}>
                    {/* Quantity Control */}
                    <div style={S.qtyBox}>
                      <button style={S.qtyBtn}
                        onClick={() => updateQuantity(product._id, item.quantity - 1)}>−</button>
                      <span style={S.qtyNum}>{item.quantity}</span>
                      <button style={S.qtyBtn}
                        onClick={() => updateQuantity(product._id, item.quantity + 1)}>+</button>
                    </div>

                    {/* Price */}
                    <div style={S.priceCol}>
                      <span style={S.itemPrice}>₹{product.price.toLocaleString('en-IN')}</span>
                      <span style={{ color:'#6b7280', fontSize:13 }}>× {item.quantity}</span>
                      <span style={S.subtotal}>= ₹{subtotal.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  {/* Remove */}
                  <button style={S.removeBtn} onClick={() => removeFromCart(product._id)}>
                    🗑️ Remove
                  </button>
                </div>
              </div>
            );
          })}

          {/* Clear Cart */}
          <button style={S.clearBtn} onClick={() => { if(window.confirm('Cart empty करायचे?')) clearCart(); }}>
            🗑️ Clear Entire Cart
          </button>
        </div>

        {/* RIGHT — Order Summary */}
        <div style={S.summaryCard}>
          <h2 style={S.summaryTitle}>🧾 Order Summary</h2>

          <div style={S.summaryRows}>
            <div style={S.sumRow}>
              <span>Price ({cartItems.length} items)</span>
              <span>₹{totalAmount.toLocaleString('en-IN')}</span>
            </div>
            <div style={S.sumRow}>
              <span>Delivery</span>
              <span style={{ color: deliveryCharge === 0 ? '#16a34a' : '#1f2937' }}>
                {deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}
              </span>
            </div>
            <div style={S.sumRow}>
              <span>Tax (5% GST)</span>
              <span>₹{tax.toLocaleString('en-IN')}</span>
            </div>
            {deliveryCharge === 0 && (
              <div style={S.savingRow}>
                🎉 You save ₹{(Math.round(totalAmount*0.25) + 49).toLocaleString('en-IN')} on this order!
              </div>
            )}
            <hr style={{ border:'none', borderTop:'2px dashed #e5e7eb', margin:'8px 0' }} />
            <div style={S.totalRow}>
              <span>Total Amount</span>
              <span>₹{grandTotal.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {user ? (
            <button style={S.checkoutBtn} onClick={() => navigate('/checkout')}>
              Proceed to Checkout →
            </button>
          ) : (
            <>
              <button style={S.checkoutBtn} onClick={() => navigate('/login')}>
                Login to Checkout →
              </button>
              <p style={{ textAlign:'center', fontSize:13, color:'#6b7280', marginTop:8 }}>
                Login to place order
              </p>
            </>
          )}

          <button style={S.continueBtn} onClick={() => navigate('/')}>
            ← Continue Shopping
          </button>

          {/* Trust badges */}
          <div style={S.trust}>
            <span>🔒 Secure Checkout</span>
            <span>🚚 Free Delivery ₹499+</span>
            <span>🔄 Easy Returns</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const S = {
  page:        { maxWidth:1200, margin:'0 auto', padding:'24px 16px', fontFamily:'sans-serif' },
  empty:       { display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:'60vh', textAlign:'center' },
  shopBtn:     { background:'#4f46e5', color:'white', border:'none', padding:'14px 32px', borderRadius:10, cursor:'pointer', fontSize:16, fontWeight:700 },
  title:       { fontSize:26, fontWeight:800, color:'#1f2937', marginBottom:24 },
  itemCount:   { fontSize:18, color:'#6b7280', fontWeight:400 },
  layout:      { display:'grid', gridTemplateColumns:'1fr 380px', gap:24, alignItems:'start' },
  itemsCol:    { display:'flex', flexDirection:'column', gap:16 },

  itemCard:    { background:'white', borderRadius:14, padding:20, boxShadow:'0 2px 12px rgba(0,0,0,.06)', display:'flex', gap:20 },
  itemImg:     { width:120, height:120, objectFit:'cover', borderRadius:10, cursor:'pointer', flexShrink:0 },
  itemInfo:    { flex:1, display:'flex', flexDirection:'column', gap:6 },
  catLabel:    { fontSize:11, fontWeight:700, color:'#4f46e5', textTransform:'uppercase', margin:0 },
  itemName:    { fontSize:16, fontWeight:700, color:'#1f2937', cursor:'pointer', margin:0 },

  qtyPriceRow: { display:'flex', alignItems:'center', gap:20, marginTop:8 },
  qtyBox:      { display:'flex', alignItems:'center', border:'1px solid #d1d5db', borderRadius:8, overflow:'hidden' },
  qtyBtn:      { background:'#f3f4f6', border:'none', padding:'6px 14px', cursor:'pointer', fontSize:18, fontWeight:700 },
  qtyNum:      { padding:'6px 18px', fontWeight:700, fontSize:15 },

  priceCol:    { display:'flex', alignItems:'center', gap:8 },
  itemPrice:   { fontSize:18, fontWeight:700, color:'#1f2937' },
  subtotal:    { fontSize:18, fontWeight:800, color:'#4f46e5' },

  removeBtn:   { background:'none', border:'none', color:'#ef4444', cursor:'pointer', fontSize:13, fontWeight:600, width:'fit-content', padding:0, marginTop:4 },
  clearBtn:    { background:'#fee2e2', color:'#ef4444', border:'none', padding:'10px 20px', borderRadius:8, cursor:'pointer', fontWeight:600, alignSelf:'flex-start' },

  summaryCard: { background:'white', borderRadius:16, padding:24, boxShadow:'0 4px 20px rgba(0,0,0,.08)', position:'sticky', top:80 },
  summaryTitle:{ fontSize:18, fontWeight:700, color:'#16a34a', marginBottom:16, paddingBottom:10, borderBottom:'1px solid #e5e7eb' },
  summaryRows: { display:'flex', flexDirection:'column', gap:12, marginBottom:20 },
  sumRow:      { display:'flex', justifyContent:'space-between', fontSize:15, color:'#4b5563' },
  savingRow:   { background:'#dcfce7', color:'#16a34a', padding:'8px 12px', borderRadius:8, fontSize:13, fontWeight:600, textAlign:'center' },
  totalRow:    { display:'flex', justifyContent:'space-between', fontSize:18, fontWeight:800, color:'#1f2937' },

  checkoutBtn: { width:'100%', padding:'14px', background:'#f97316', color:'white', border:'none', borderRadius:10, fontWeight:800, fontSize:16, cursor:'pointer', marginBottom:10 },
  continueBtn: { width:'100%', padding:'12px', background:'white', color:'#4f46e5', border:'2px solid #4f46e5', borderRadius:10, fontWeight:700, fontSize:14, cursor:'pointer' },
  trust:       { display:'flex', flexDirection:'column', gap:6, marginTop:16, paddingTop:14, borderTop:'1px solid #f3f4f6' },
};

export default CartPage;