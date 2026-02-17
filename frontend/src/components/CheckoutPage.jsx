// frontend/src/components/CheckoutPage.jsx
import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';

const CheckoutPage = () => {
  const { cartItems, totalAmount, clearCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName:  user?.name || '',
    email:     user?.email || '',
    phone:     '',
    address:   '',
    city:      '',
    state:     '',
    pincode:   '',
    payMethod: 'cod'
  });
  const [ordered, setOrdered] = useState(false);
  const [loading, setLoading] = useState(false);

  const deliveryCharge = totalAmount >= 499 ? 0 : 49;
  const tax            = Math.round(totalAmount * 0.05);
  const grandTotal     = totalAmount + deliveryCharge + tax;

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleOrder = async () => {
    const { fullName, phone, address, city, state, pincode } = form;
    if (!fullName || !phone || !address || !city || !state || !pincode) {
      alert('All Fields Required!');
      return;
    }
    setLoading(true);
    // Simulate processing
    await new Promise(r => setTimeout(r, 1500));
    setLoading(false);
    setOrdered(true);
    clearCart();
  };

  // ── Order Success Screen ─────────────────────
  if (ordered) return (
    <div style={S.successPage}>
      <div style={S.successCard}>
        <div style={{ fontSize:80 }}>🎉</div>
        <h2 style={S.successTitle}>Order Placed Successfully!</h2>
        <p style={{ color:'#6b7280', marginBottom:8 }}>
          Thank you <strong>{form.fullName}</strong>! Your order has been placed.
        </p>
        <div style={S.orderIdBox}>
          Order ID: <strong>ORD-{Date.now().toString().slice(-8)}</strong>
        </div>
        <div style={S.deliveryMsg}>
          📦 Expected delivery: <strong>3-5 business days</strong>
        </div>
        <p style={{ color:'#6b7280', fontSize:13 }}>
          Confirmation SMS sent to {form.phone}
        </p>
        <button style={S.homeBtn} onClick={() => navigate('/')}>
          🛍️ Continue Shopping
        </button>
      </div>
    </div>
  );

  if (cartItems.length === 0) {
    navigate('/cart');
    return null;
  }

  const imgUrl = (src) => {
    if (!src) return 'https://via.placeholder.com/60?text=img';
    return src.startsWith('http') ? src : `http://localhost:5000${src}`;
  };

  return (
    <div style={S.page}>
      <h1 style={S.title}>🔐 Checkout</h1>

      <div style={S.layout}>
        {/* LEFT — Delivery + Payment */}
        <div style={{ display:'flex', flexDirection:'column', gap:20 }}>

          {/* Delivery Address */}
          <div style={S.card}>
            <h2 style={S.cardTitle}>📍 Delivery Address</h2>
            <div style={S.formGrid}>
              {[
                { name:'fullName', label:'Full Name *', placeholder:'Swapnil Jadhav' },
                { name:'email',    label:'Email *',     placeholder:'you@email.com', type:'email' },
                { name:'phone',    label:'Phone *',     placeholder:'9876543210',    type:'tel' },
              ].map(f => (
                <div key={f.name} style={S.formGroup}>
                  <label style={S.label}>{f.label}</label>
                  <input name={f.name} type={f.type||'text'} value={form[f.name]}
                    onChange={handleChange} placeholder={f.placeholder} style={S.input} />
                </div>
              ))}

              <div style={{ ...S.formGroup, gridColumn:'1/-1' }}>
                <label style={S.label}>Address *</label>
                <textarea name="address" value={form.address} onChange={handleChange}
                  placeholder="House No, Street, Area..." style={{ ...S.input, height:80, resize:'vertical' }} />
              </div>

              {[
                { name:'city',    label:'City *',       placeholder:'Pune' },
                { name:'state',   label:'State *',      placeholder:'Maharashtra' },
                { name:'pincode', label:'Pincode *',    placeholder:'411001' },
              ].map(f => (
                <div key={f.name} style={S.formGroup}>
                  <label style={S.label}>{f.label}</label>
                  <input name={f.name} value={form[f.name]} onChange={handleChange}
                    placeholder={f.placeholder} style={S.input} />
                </div>
              ))}
            </div>
          </div>

          {/* Payment Method */}
          <div style={S.card}>
            <h2 style={S.cardTitle}>💳 Payment Method</h2>
            <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
              {[
                { val:'cod',   icon:'💵', label:'Cash on Delivery',    sub:'Pay when you receive' },
                { val:'upi',   icon:'📱', label:'UPI / Google Pay',    sub:'PhonePe, GPay, Paytm' },
                { val:'card',  icon:'💳', label:'Credit / Debit Card', sub:'All major cards accepted' },
                { val:'netb',  icon:'🏦', label:'Net Banking',         sub:'All major banks' },
              ].map(opt => (
                <label key={opt.val} style={{ ...S.payOption, background: form.payMethod===opt.val ? '#ede9fe' : 'white', border: form.payMethod===opt.val ? '2px solid #4f46e5' : '2px solid #e5e7eb' }}>
                  <input type="radio" name="payMethod" value={opt.val}
                    checked={form.payMethod===opt.val} onChange={handleChange} style={{ marginRight:12 }} />
                  <span style={{ fontSize:24 }}>{opt.icon}</span>
                  <div>
                    <p style={{ fontWeight:700, color:'#1f2937', margin:0 }}>{opt.label}</p>
                    <p style={{ color:'#6b7280', fontSize:12, margin:0 }}>{opt.sub}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT — Order Summary */}
        <div style={S.summary}>
          <h2 style={S.cardTitle}>🧾 Order Summary</h2>

          {/* Items list */}
          <div style={{ display:'flex', flexDirection:'column', gap:12, marginBottom:16 }}>
            {cartItems.map(item => (
              <div key={item._id || item.product._id} style={S.sumItem}>
                <img src={imgUrl(item.product.images?.[0])} alt="" style={S.sumImg}
                  onError={e => { e.target.src='https://via.placeholder.com/60?text=img'; }} />
                <div style={{ flex:1 }}>
                  <p style={{ fontWeight:600, fontSize:14, margin:'0 0 2px' }}>{item.product.name}</p>
                  <p style={{ color:'#6b7280', fontSize:12, margin:0 }}>Qty: {item.quantity}</p>
                </div>
                <span style={{ fontWeight:700, color:'#4f46e5', fontSize:15 }}>
                  ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>

          <hr style={{ border:'none', borderTop:'1px solid #e5e7eb', margin:'12px 0' }} />

          {/* Totals */}
          {[
            ['Subtotal',  `₹${totalAmount.toLocaleString('en-IN')}`],
            ['Delivery',  deliveryCharge===0 ? 'FREE' : `₹${deliveryCharge}`],
            ['GST (5%)',  `₹${tax.toLocaleString('en-IN')}`],
          ].map(([k,v]) => (
            <div key={k} style={{ display:'flex', justifyContent:'space-between', fontSize:14, color:'#4b5563', marginBottom:8 }}>
              <span>{k}</span><span>{v}</span>
            </div>
          ))}

          <div style={{ display:'flex', justifyContent:'space-between', fontSize:20, fontWeight:800, color:'#1f2937', padding:'12px 0', borderTop:'2px solid #e5e7eb', marginTop:8 }}>
            <span>Total</span>
            <span>₹{grandTotal.toLocaleString('en-IN')}</span>
          </div>

          <button style={{ ...S.placeBtn, opacity: loading ? .7 : 1 }}
            onClick={handleOrder} disabled={loading}>
            {loading ? '⏳ Processing...' : `✅ Place Order — ₹${grandTotal.toLocaleString('en-IN')}`}
          </button>

          <button style={S.backBtn} onClick={() => navigate('/cart')}>← Back to Cart</button>
        </div>
      </div>
    </div>
  );
};

const S = {
  page:         { maxWidth:1100, margin:'0 auto', padding:'24px 16px', fontFamily:'sans-serif' },
  title:        { fontSize:26, fontWeight:800, color:'#1f2937', marginBottom:24 },
  layout:       { display:'grid', gridTemplateColumns:'1fr 380px', gap:24, alignItems:'start' },
  card:         { background:'white', borderRadius:14, padding:24, boxShadow:'0 2px 12px rgba(0,0,0,.06)' },
  cardTitle:    { fontSize:17, fontWeight:700, color:'#1f2937', marginBottom:18, paddingBottom:10, borderBottom:'1px solid #f3f4f6' },
  formGrid:     { display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 },
  formGroup:    { display:'flex', flexDirection:'column', gap:6 },
  label:        { fontWeight:600, color:'#374151', fontSize:14 },
  input:        { padding:'10px 12px', border:'2px solid #e5e7eb', borderRadius:8, fontSize:14, outline:'none', fontFamily:'inherit' },
  payOption:    { display:'flex', alignItems:'center', gap:12, padding:'14px 16px', borderRadius:10, cursor:'pointer' },
  summary:      { background:'white', borderRadius:14, padding:24, boxShadow:'0 4px 20px rgba(0,0,0,.08)', position:'sticky', top:80 },
  sumItem:      { display:'flex', alignItems:'center', gap:12 },
  sumImg:       { width:56, height:56, objectFit:'cover', borderRadius:8 },
  placeBtn:     { width:'100%', padding:'15px', background:'#16a34a', color:'white', border:'none', borderRadius:10, fontWeight:800, fontSize:16, cursor:'pointer', marginBottom:10 },
  backBtn:      { width:'100%', padding:'12px', background:'white', color:'#4f46e5', border:'2px solid #4f46e5', borderRadius:10, fontWeight:700, fontSize:14, cursor:'pointer' },

  successPage:  { display:'flex', alignItems:'center', justifyContent:'center', minHeight:'80vh' },
  successCard:  { background:'white', borderRadius:20, padding:48, boxShadow:'0 8px 40px rgba(0,0,0,.1)', textAlign:'center', maxWidth:480 },
  successTitle: { fontSize:28, fontWeight:800, color:'#16a34a', margin:'16px 0 8px' },
  orderIdBox:   { background:'#f0fdf4', padding:'12px 24px', borderRadius:10, margin:'16px 0', fontSize:16, color:'#15803d' },
  deliveryMsg:  { background:'#eff6ff', padding:'12px 24px', borderRadius:10, marginBottom:16, fontSize:14, color:'#1d4ed8' },
  homeBtn:      { background:'#4f46e5', color:'white', border:'none', padding:'14px 32px', borderRadius:10, cursor:'pointer', fontSize:16, fontWeight:700, marginTop:8 },
};

export default CheckoutPage;