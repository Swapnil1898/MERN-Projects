// frontend/src/components/ProductCard.jsx

import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ProductCard = ({ product, onDelete }) => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const isOwner = user && product.createdBy?._id === user._id;

  const imgUrl = (src) => {
    if (!src) return 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400';
    return src.startsWith('http') ? src : `http://localhost:5000${src}`;
  };

  const goDetail  = () => navigate(`/product/${product._id}`);

  const handleEdit = (e) => {
    e.stopPropagation();
    navigate(`/edit-product/${product._id}`, { state: { product } });
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    if (window.confirm(`"${product.name}" delete करायचे?`)) onDelete(product._id);
  };

  const mrp      = Math.round(product.price * 1.25);
  const discount = Math.round(((mrp - product.price) / mrp) * 100);

  return (
    <div style={S.card} onClick={goDetail}>
      {/* Image */}
      <div style={S.imgBox}>
        <img
          src={imgUrl(product.images?.[0])}
          alt={product.name}
          style={S.img}
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400'; }}
        />
        <span style={product.stock > 0 ? S.badgeGreen : S.badgeRed}>
          {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
        </span>
        <span style={S.discBadge}>{discount}% off</span>
      </div>

      {/* Body */}
      <div style={S.body}>
        <span style={S.catTag}>{product.category}</span>
        <h3 style={S.name}>{product.name}</h3>

        {/* Stars */}
        <div style={S.stars}>
          {[1,2,3,4,5].map(i => (
            <span key={i} style={{ color: i <= 4 ? '#f59e0b' : '#d1d5db', fontSize:16 }}>★</span>
          ))}
          <span style={S.ratingNum}>4.5</span>
          <span style={S.ratingCount}>(128)</span>
        </div>

        <p style={S.desc}>
          {product.description.length > 75
            ? product.description.slice(0, 75) + '...'
            : product.description}
        </p>

        {/* Price */}
        <div style={S.priceRow}>
          <span style={S.price}>₹{product.price.toLocaleString('en-IN')}</span>
          <span style={S.mrp}>₹{mrp.toLocaleString('en-IN')}</span>
        </div>

        <p style={{ fontSize:12, color: product.stock > 0 ? '#16a34a' : '#ef4444', margin:'2px 0 8px' }}>
          {product.stock > 0 ? `✅ ${product.stock} units left` : '❌ Out of Stock'}
        </p>

        <button style={S.viewBtn}>View Details →</button>

        {isOwner && (
          <div style={S.ownerRow}>
            <button style={S.editBtn} onClick={handleEdit}>✏️ Edit</button>
            <button style={S.delBtn}  onClick={handleDelete}>🗑️ Delete</button>
          </div>
        )}
      </div>
    </div>
  );
};

const S = {
  card:       { background:'white', borderRadius:14, overflow:'hidden', boxShadow:'0 2px 12px rgba(0,0,0,0.08)', cursor:'pointer', display:'flex', flexDirection:'column' },
  imgBox:     { position:'relative', height:220, background:'#f3f4f6', overflow:'hidden' },
  img:        { width:'100%', height:'100%', objectFit:'cover' },
  badgeGreen: { position:'absolute', top:10, right:10, background:'#10b981', color:'white', padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:700 },
  badgeRed:   { position:'absolute', top:10, right:10, background:'#ef4444', color:'white', padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:700 },
  discBadge:  { position:'absolute', top:10, left:10, background:'#4f46e5', color:'white', padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:700 },
  body:       { padding:'14px 16px', display:'flex', flexDirection:'column', gap:6, flex:1 },
  catTag:     { fontSize:11, fontWeight:700, color:'#4f46e5', textTransform:'uppercase', letterSpacing:'.5px' },
  name:       { fontSize:15, fontWeight:700, color:'#1f2937', lineHeight:1.35, margin:'2px 0' },
  stars:      { display:'flex', alignItems:'center', gap:2 },
  ratingNum:  { fontWeight:700, color:'#1f2937', fontSize:13, marginLeft:4 },
  ratingCount:{ color:'#9ca3af', fontSize:12 },
  desc:       { color:'#6b7280', fontSize:13, lineHeight:1.5 },
  priceRow:   { display:'flex', alignItems:'center', gap:8 },
  price:      { fontSize:20, fontWeight:800, color:'#1f2937' },
  mrp:        { fontSize:13, color:'#9ca3af', textDecoration:'line-through' },
  viewBtn:    { width:'100%', padding:'10px', background:'#4f46e5', color:'white', border:'none', borderRadius:8, fontWeight:700, cursor:'pointer', fontSize:14, marginTop:4 },
  ownerRow:   { display:'flex', gap:8, paddingTop:8, borderTop:'1px solid #f3f4f6', marginTop:2 },
  editBtn:    { flex:1, padding:'7px', background:'#ede9fe', color:'#4f46e5', border:'none', borderRadius:7, fontWeight:600, cursor:'pointer', fontSize:13 },
  delBtn:     { flex:1, padding:'7px', background:'#fee2e2', color:'#ef4444', border:'none', borderRadius:7, fontWeight:600, cursor:'pointer', fontSize:13 },
};

export default ProductCard;