import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, API_URL } = useContext(AuthContext);
  const { addToCart } = useContext(CartContext);

  const [product,   setProduct]   = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState('');
  const [activeImg, setActiveImg] = useState(0);
  const [quantity,  setQuantity]  = useState(1);
  const [cartMsg,   setCartMsg]   = useState('');

  useEffect(() => { fetchProduct(); }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/products/${id}`);
      setProduct(res.data.data);
    } catch { setError('Product not found'); }
    finally  { setLoading(false); }
  };

  const imgUrl = (src) => {
    if (!src) return 'https://via.placeholder.com/600x500?text=No+Image';
    return src.startsWith('http') ? src : `http://localhost:5000${src}`;
  };

  const handleDelete = async () => {
    if (!window.confirm(`"${product.name}" `)) return;
    await axios.delete(`${API_URL}/products/${id}`);
    navigate('/');
  };

  const handleCart = async () => {
    const result = await addToCart(product, quantity);
    if (result.success) {
      setCartMsg('✅ Cart updated successfully!');
      setTimeout(() => setCartMsg(''), 2500);
    } else {
      setCartMsg('❌ ' + (result.message || 'Error'));
      setTimeout(() => setCartMsg(''), 2500);
    }
  };

  const handleBuyNow = async () => {
    const result = await addToCart(product, quantity);
    if (result.success) navigate('/checkout');
    else alert(result.message || 'Error adding to cart');
  };

  if (loading) return (
    <div style={S.center}>
      <div style={S.spinner} />
      <p style={{ color: '#6b7280', marginTop: 12 }}>Loading...</p>
    </div>
  );

  if (error || !product) return (
    <div style={S.center}>
      <span style={{ fontSize: 60 }}>😕</span>
      <h3>{error}</h3>
      <button style={S.btnBack} onClick={() => navigate('/')}>← Back</button>
    </div>
  );

  const isOwner = user && product.createdBy?._id === user._id;
  const imgs    = product.images?.length ? product.images : [''];
  const mrp     = Math.round(product.price * 1.25);
  const savings = mrp - product.price;
  const discPct = Math.round((savings / mrp) * 100);

  return (
    <div style={S.page}>

      {/* Breadcrumb */}
      <div style={S.breadcrumb}>
        <span style={S.breadLink} onClick={() => navigate('/')}>Home</span>
        {' › '}
        <span style={S.breadLink} onClick={() => navigate('/')}>{product.category}</span>
        {' › '}
        <span>{product.name}</span>
      </div>

      {/* Main Card */}
      <div style={S.card}>

        {/* LEFT – Image Gallery */}
        <div style={S.galleryCol}>
          {imgs.length > 1 && (
            <div style={S.thumbCol}>
              {imgs.map((img, i) => (
                <img
                  key={i}
                  src={imgUrl(img)}
                  alt=""
                  style={{ ...S.thumb, outline: activeImg === i ? '2px solid #4f46e5' : '2px solid transparent' }}
                  onClick={() => setActiveImg(i)}
                  onError={e => { e.target.src = 'https://via.placeholder.com/80?text=img'; }}
                />
              ))}
            </div>
          )}
          <div style={S.mainImgWrap}>
            <img
              src={imgUrl(imgs[activeImg])}
              alt={product.name}
              style={S.mainImg}
              onError={e => { e.target.src = 'https://via.placeholder.com/500?text=No+Image'; }}
            />
            {product.stock === 0 && <div style={S.oosBadge}>OUT OF STOCK</div>}
            <span style={S.catPill}>{product.category}</span>
          </div>
        </div>

        {/* RIGHT – Product Info */}
        <div style={S.infoCol}>

          <h1 style={S.prodName}>{product.name}</h1>

          {/* Rating */}
          <div style={S.ratingRow}>
            {[1, 2, 3, 4, 5].map(i => (
              <span key={i} style={{ color: i <= 4 ? '#f59e0b' : '#d1d5db', fontSize: 20 }}>★</span>
            ))}
            <span style={S.ratingNum}>4.5</span>
            <span style={S.pipe}>|</span>
            <span style={S.revLink}>128 Ratings</span>
            <span style={S.pipe}>|</span>
            <span style={S.revLink}>34 Reviews</span>
          </div>

          <hr style={S.hr} />

          {/* Price Block */}
          <div style={S.priceBlock}>
            <div style={S.mrpRow}>
              M.R.P: <s style={{ color: '#9ca3af' }}>₹{mrp.toLocaleString('en-IN')}</s>
            </div>
            <div style={S.dealRow}>
              <span style={S.dealPrice}>₹{product.price.toLocaleString('en-IN')}</span>
              <span style={S.saveBadge}>Save ₹{savings.toLocaleString('en-IN')} ({discPct}% off)</span>
            </div>
            <p style={{ color: '#9ca3af', fontSize: 12, margin: '2px 0' }}>Inclusive of all taxes</p>
            {product.price >= 499 && (
              <p style={{ color: '#16a34a', fontSize: 14 }}>🚚 <strong>FREE Delivery</strong></p>
            )}
          </div>

          <hr style={S.hr} />

          {/* Stock Status */}
          <div style={S.row}>
            <span style={S.label}>Status:</span>
            {product.stock > 0
              ? <span style={S.inStock}>✅ In Stock ({product.stock} units left)</span>
              : <span style={S.outStock}>❌ Currently unavailable</span>
            }
          </div>

          {/* Quantity Selector */}
          {product.stock > 0 && (
            <div style={S.row}>
              <span style={S.label}>Qty:</span>
              <div style={S.qtyCtrl}>
                <button style={S.qtyBtn} onClick={() => setQuantity(q => Math.max(1, q - 1))}>−</button>
                <span style={S.qtyNum}>{quantity}</span>
                <button style={S.qtyBtn} onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}>+</button>
              </div>
              <span style={{ color: '#6b7280', fontSize: 13 }}>
                Total: <strong style={{ color: '#4f46e5' }}>₹{(product.price * quantity).toLocaleString('en-IN')}</strong>
              </span>
            </div>
          )}

          {/* Cart Message */}
          {cartMsg && (
            <div style={{
              background: cartMsg.startsWith('✅') ? '#dcfce7' : '#fee2e2',
              color: cartMsg.startsWith('✅') ? '#16a34a' : '#ef4444',
              padding: '10px 16px', borderRadius: 8,
              fontWeight: 600, fontSize: 14
            }}>
              {cartMsg}
            </div>
          )}

          {/* Action Buttons */}
          <div style={S.btnRow}>
            <button
              style={{
                ...S.cartBtn,
                background: cartMsg.startsWith('✅') ? '#fff7ed' : '#fff7ed',
                opacity: product.stock === 0 ? 0.5 : 1
              }}
              onClick={handleCart}
              disabled={product.stock === 0}
            >
              {cartMsg.startsWith('✅') ? '✅ Added!' : '🛒 Add to Cart'}
            </button>
            <button
              style={{ ...S.buyBtn, opacity: product.stock === 0 ? 0.5 : 1 }}
              onClick={handleBuyNow}
              disabled={product.stock === 0}
            >
              ⚡ Buy Now
            </button>
          </div>

          {/* Offers */}
          <div style={S.offersBox}>
            <p style={S.offTitle}>🏷️ Available Offers</p>
            <p style={S.offItem}>✦ 10% off on HDFC Bank Cards</p>
            <p style={S.offItem}>✦ 1-year extended warranty free</p>
            <p style={S.offItem}>✦ No-cost EMI from ₹{Math.round(product.price / 6).toLocaleString('en-IN')}/month</p>
          </div>

          {/* Services */}
          <div style={S.serviceBox}>
            {[
              ['📦', 'Free Delivery',  '2-4 business days'],
              ['🔄', '7-Day Return',   'Easy return policy'],
              ['🛡️', '1 Year Warranty','Manufacturer warranty'],
            ].map(([icon, title, sub]) => (
              <div key={title} style={S.serviceItem}>
                <span style={{ fontSize: 22 }}>{icon}</span>
                <div>
                  <strong>{title}</strong>
                  <p style={{ color: '#6b7280', fontSize: 12, margin: 0 }}>{sub}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Seller */}
          <div style={S.row}>
            <span style={S.label}>Sold by:</span>
            <span style={{ color: '#4f46e5', fontWeight: 600 }}>
              {product.createdBy?.name || 'TopSeller India'}
            </span>
            <span style={S.sellerBadge}>⭐ Top Rated</span>
          </div>

          {/* Owner Edit/Delete */}
          {isOwner && (
            <div style={S.ownerBar}>
              <button
                style={S.editBtn}
                onClick={() => navigate(`/edit-product/${product._id}`, { state: { product } })}
              >
                ✏️ Edit
              </button>
              <button style={S.delBtn} onClick={handleDelete}>🗑️ Delete</button>
            </div>
          )}

        </div>
      </div>

      {/* Description */}
      <div style={S.section}>
        <h2 style={S.secTitle}>📝 Product Description</h2>
        <p style={{ color: '#4b5563', lineHeight: 1.85, fontSize: 15 }}>{product.description}</p>
      </div>

      {/* Details Table */}
      <div style={S.section}>
        <h2 style={S.secTitle}>📋 Product Details</h2>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <tbody>
            {[
              ['Category',   product.category],
              ['Stock',      `${product.stock} units`],
              ['Price',      `₹${product.price.toLocaleString('en-IN')}`],
              ['Seller',     product.createdBy?.name || 'Admin'],
              ['Listed On',  new Date(product.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })],
            ].map(([k, v], i) => (
              <tr key={k} style={{ background: i % 2 === 0 ? '#f9fafb' : 'white' }}>
                <td style={{ padding: '11px 16px', fontWeight: 600, color: '#374151', width: '35%', border: '1px solid #e5e7eb', fontSize: 14 }}>{k}</td>
                <td style={{ padding: '11px 16px', color: '#4b5563', border: '1px solid #e5e7eb', fontSize: 14 }}>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Ratings Summary */}
      <div style={S.section}>
        <h2 style={S.secTitle}>⭐ Customer Ratings</h2>
        <div style={{ display: 'flex', gap: 40, alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 100 }}>
            <span style={{ fontSize: 52, fontWeight: 800, color: '#1f2937', lineHeight: 1 }}>4.5</span>
            <span style={{ color: '#f59e0b', fontSize: 20 }}>★★★★☆</span>
            <span style={{ color: '#6b7280', fontSize: 13 }}>128 ratings</span>
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[['5 ★', 60], ['4 ★', 25], ['3 ★', 10], ['2 ★', 3], ['1 ★', 2]].map(([lbl, pct]) => (
              <div key={lbl} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ color: '#4f46e5', fontWeight: 600, fontSize: 13, minWidth: 32 }}>{lbl}</span>
                <div style={{ flex: 1, background: '#e5e7eb', borderRadius: 20, height: 10, overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: '#f59e0b', borderRadius: 20 }} />
                </div>
                <span style={{ color: '#6b7280', fontSize: 12, minWidth: 32 }}>{pct}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <button style={S.btnBack} onClick={() => navigate('/')}>← Back to All Products</button>
    </div>
  );
};

const S = {
  page:        { maxWidth: 1200, margin: '0 auto', padding: '20px 16px', fontFamily: 'sans-serif' },
  center:      { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 400, gap: 16 },
  spinner:     { width: 48, height: 48, border: '4px solid #e5e7eb', borderTop: '4px solid #4f46e5', borderRadius: '50%', animation: 'spin 1s linear infinite' },
  btnBack:     { display: 'block', margin: '8px auto 32px', padding: '12px 32px', background: 'white', border: '2px solid #4f46e5', color: '#4f46e5', borderRadius: 10, cursor: 'pointer', fontWeight: 700, fontSize: 15 },
  breadcrumb:  { fontSize: 14, color: '#6b7280', marginBottom: 16 },
  breadLink:   { color: '#4f46e5', cursor: 'pointer' },
  card:        { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, background: 'white', borderRadius: 16, padding: 28, boxShadow: '0 4px 24px rgba(0,0,0,0.07)', marginBottom: 20 },
  galleryCol:  { display: 'flex', gap: 10 },
  thumbCol:    { display: 'flex', flexDirection: 'column', gap: 8 },
  thumb:       { width: 68, height: 68, objectFit: 'cover', borderRadius: 8, cursor: 'pointer' },
  mainImgWrap: { position: 'relative', flex: 1, borderRadius: 12, overflow: 'hidden', background: '#f3f4f6', minHeight: 400 },
  mainImg:     { width: '100%', height: '100%', objectFit: 'cover', maxHeight: 450 },
  oosBadge:    { position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700 },
  catPill:     { position: 'absolute', top: 10, left: 10, background: 'rgba(79,70,229,0.9)', color: 'white', padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 },
  infoCol:     { display: 'flex', flexDirection: 'column', gap: 14 },
  prodName:    { fontSize: 22, fontWeight: 700, color: '#1f2937', lineHeight: 1.35 },
  ratingRow:   { display: 'flex', alignItems: 'center', gap: 6 },
  ratingNum:   { fontWeight: 700, color: '#1f2937', marginLeft: 4 },
  pipe:        { color: '#d1d5db', margin: '0 4px' },
  revLink:     { color: '#4f46e5', fontSize: 14 },
  hr:          { border: 'none', borderTop: '1px solid #f3f4f6', margin: '4px 0' },
  priceBlock:  { display: 'flex', flexDirection: 'column', gap: 4 },
  mrpRow:      { color: '#6b7280', fontSize: 14 },
  dealRow:     { display: 'flex', alignItems: 'center', gap: 10 },
  dealPrice:   { fontSize: 32, fontWeight: 800, color: '#1f2937' },
  saveBadge:   { background: '#dcfce7', color: '#16a34a', padding: '4px 12px', borderRadius: 20, fontSize: 13, fontWeight: 700 },
  row:         { display: 'flex', alignItems: 'center', gap: 12 },
  label:       { fontWeight: 700, color: '#374151', minWidth: 60 },
  inStock:     { color: '#16a34a', fontWeight: 600 },
  outStock:    { color: '#ef4444', fontWeight: 600 },
  qtyCtrl:     { display: 'flex', alignItems: 'center', border: '1px solid #d1d5db', borderRadius: 8, overflow: 'hidden' },
  qtyBtn:      { background: '#f3f4f6', border: 'none', padding: '8px 18px', cursor: 'pointer', fontSize: 20, fontWeight: 700 },
  qtyNum:      { padding: '8px 22px', fontWeight: 700, fontSize: 16 },
  btnRow:      { display: 'flex', gap: 12 },
  cartBtn:     { flex: 1, padding: '14px', color: '#c2410c', border: '2px solid #ea580c', borderRadius: 10, fontWeight: 700, fontSize: 15, cursor: 'pointer', background: '#fff7ed' },
  buyBtn:      { flex: 1, padding: '14px', background: '#4f46e5', color: 'white', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 15, cursor: 'pointer' },
  offersBox:   { background: '#fefce8', border: '1px solid #fef08a', borderRadius: 10, padding: 14 },
  offTitle:    { fontWeight: 700, color: '#854d0e', marginBottom: 8 },
  offItem:     { color: '#713f12', fontSize: 13, marginBottom: 4 },
  serviceBox:  { background: '#f0fdf4', borderRadius: 10, padding: 14, display: 'flex', flexDirection: 'column', gap: 12 },
  serviceItem: { display: 'flex', alignItems: 'flex-start', gap: 12 },
  sellerBadge: { background: '#fef9c3', color: '#854d0e', padding: '2px 10px', borderRadius: 20, fontSize: 12 },
  ownerBar:    { display: 'flex', gap: 10, paddingTop: 10, borderTop: '1px solid #f3f4f6' },
  editBtn:     { flex: 1, padding: '10px', background: '#4f46e5', color: 'white', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer' },
  delBtn:      { flex: 1, padding: '10px', background: '#ef4444', color: 'white', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer' },
  section:     { background: 'white', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', marginBottom: 16 },
  secTitle:    { fontSize: 18, fontWeight: 700, color: '#1f2937', marginBottom: 14 },
};

export default ProductDetail;