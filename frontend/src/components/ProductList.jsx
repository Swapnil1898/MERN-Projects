// frontend/src/components/ProductList.jsx

import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import ProductCard from './ProductCard';
import { AuthContext } from '../context/AuthContext';

const CATS = [
  { label:'All',             icon:'🛍️' },
  { label:'Electronics',    icon:'💻' },
  { label:'Clothing',       icon:'👕' },
  { label:'Books',          icon:'📚' },
  { label:'Home & Kitchen', icon:'🏠' },
  { label:'Sports',         icon:'⚽' },
  { label:'Toys',           icon:'🧸' },
  { label:'Beauty',         icon:'💄' },
  { label:'Furniture',      icon:'🪑' },
  { label:'Other',          icon:'📦' },
];

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');
  const [search,   setSearch]   = useState('');
  const [category, setCategory] = useState('All');
  const [sortBy,   setSortBy]   = useState('newest');

  const { API_URL } = useContext(AuthContext);

  useEffect(() => { fetchProducts(); }, []);
  useEffect(() => { applyFilters();  }, [search, category, sortBy, products]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/products`);
      setProducts(res.data.data);
      setError('');
    } catch {
      setError('Backend not started! Terminal: cd backend → npm run dev');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let data = [...products];
    if (category !== 'All')     data = data.filter(p => p.category === category);
    if (search.trim())           data = data.filter(p =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase())
    );
    if (sortBy === 'price_low')  data.sort((a,b) => a.price - b.price);
    if (sortBy === 'price_high') data.sort((a,b) => b.price - a.price);
    if (sortBy === 'newest')     data.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
    setFiltered(data);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/products/${id}`);
      setProducts(prev => prev.filter(p => p._id !== id));
    } catch { alert('Delete error'); }
  };

  if (loading) return (
    <div style={S.center}>
      <div style={S.spinner} />
      <p style={{ color:'#6b7280', marginTop:12 }}>Loading products...</p>
    </div>
  );

  return (
    <div style={S.page}>
      <div style={S.header}>
        <h1 style={S.title}>🛒 Product Catalog</h1>
        <p style={S.sub}>Browse and manage your products</p>
      </div>

      {error && (
        <div style={S.errorBox}>
          ⚠️ <strong>{error}</strong>
          <button style={S.retryBtn} onClick={fetchProducts}>🔄 Retry</button>
        </div>
      )}

      {/* Search + Sort */}
      <div style={S.searchRow}>
        <input
          style={S.searchInput}
          type="text"
          placeholder="🔍  Search products..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select style={S.sortSelect} value={sortBy} onChange={e => setSortBy(e.target.value)}>
          <option value="newest">🕐 Newest First</option>
          <option value="price_low">💰 Price: Low → High</option>
          <option value="price_high">💎 Price: High → Low</option>
        </select>
      </div>

      {/* Category Pills */}
      <div style={S.catRow}>
        {CATS.map(({ label, icon }) => (
          <button
            key={label}
            style={category === label ? S.pillActive : S.pill}
            onClick={() => setCategory(label)}
          >
            {icon} {label}
          </button>
        ))}
      </div>

      {/* Count + Clear */}
      <div style={S.countRow}>
        <span style={S.countText}>
          {filtered.length} product{filtered.length !== 1 ? 's' : ''}
          {category !== 'All' && ` in "${category}"`}
          {search && ` matching "${search}"`}
        </span>
        {(search || category !== 'All') && (
          <button style={S.clearBtn} onClick={() => { setSearch(''); setCategory('All'); }}>
            ✕ Clear Filters
          </button>
        )}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div style={S.emptyBox}>
          <div style={{ fontSize:64 }}>😕</div>
          <h3>No products found</h3>
          <p style={{ color:'#9ca3af' }}>Try a different search or category</p>
        </div>
      ) : (
        <div style={S.grid}>
          {filtered.map(p => (
            <ProductCard key={p._id} product={p} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
};

const S = {
  page:       { maxWidth:1400, margin:'0 auto', padding:'24px 16px', fontFamily:'sans-serif' },
  center:     { display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:400 },
  spinner:    { width:48, height:48, border:'4px solid #e5e7eb', borderTop:'4px solid #4f46e5', borderRadius:'50%', animation:'spin 1s linear infinite' },
  header:     { textAlign:'center', marginBottom:28 },
  title:      { fontSize:'2.2rem', fontWeight:800, color:'#1f2937', marginBottom:6 },
  sub:        { color:'#6b7280', fontSize:'1rem' },
  errorBox:   { background:'#fee2e2', color:'#991b1b', padding:'14px 20px', borderRadius:10, marginBottom:20, display:'flex', alignItems:'center', justifyContent:'space-between', border:'1px solid #fecaca', fontSize:14 },
  retryBtn:   { background:'#ef4444', color:'white', border:'none', padding:'7px 16px', borderRadius:6, cursor:'pointer', fontWeight:600 },
  searchRow:  { display:'flex', gap:12, background:'white', padding:'14px 16px', borderRadius:12, boxShadow:'0 1px 6px rgba(0,0,0,0.06)', marginBottom:16 },
  searchInput:{ flex:1, padding:'10px 14px', border:'2px solid #e5e7eb', borderRadius:8, fontSize:15, outline:'none' },
  sortSelect: { padding:'10px 14px', border:'2px solid #e5e7eb', borderRadius:8, fontSize:14, cursor:'pointer', minWidth:200 },
  catRow:     { display:'flex', gap:10, overflowX:'auto', paddingBottom:8, marginBottom:20, scrollbarWidth:'none' },
  pill:       { display:'flex', alignItems:'center', gap:5, padding:'8px 18px', whiteSpace:'nowrap', border:'2px solid #e5e7eb', borderRadius:30, background:'white', cursor:'pointer', fontSize:14, fontWeight:500, color:'#374151', flexShrink:0 },
  pillActive: { display:'flex', alignItems:'center', gap:5, padding:'8px 18px', whiteSpace:'nowrap', border:'2px solid #4f46e5', borderRadius:30, background:'#4f46e5', cursor:'pointer', fontSize:14, fontWeight:700, color:'white', flexShrink:0 },
  countRow:   { display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 },
  countText:  { color:'#6b7280', fontSize:14 },
  clearBtn:   { background:'#f3f4f6', border:'none', padding:'6px 14px', borderRadius:6, cursor:'pointer', fontSize:13 },
  grid:       { display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(270px,1fr))', gap:20 },
  emptyBox:   { textAlign:'center', padding:'60px 20px', background:'white', borderRadius:16 },
};

export default ProductList;