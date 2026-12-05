import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api.js';
import CategoryCard from '../components/CategoryCard.jsx';
import Loader from '../components/Loader.jsx';
import useSEO from '../hooks/useSEO.js';

export default function Categories() {
  const [cats, setCats] = useState(null);
  useSEO({ title: 'All Categories', description: 'Browse all Daraz product categories on DealDost.' });
  useEffect(() => { api.get('/categories').then(({ data }) => setCats(data)).catch(() => setCats([])); }, []);

  return (
    <div className="container">
      <nav className="breadcrumbs"><Link to="/">Home</Link> / <span>Categories</span></nav>
      <h1 className="page-title">All Categories</h1>
      {!cats ? <Loader /> : (
        <div className="category-grid">
          {cats.map((c) => <CategoryCard key={c._id} category={c} />)}
        </div>
      )}
    </div>
  );
}
