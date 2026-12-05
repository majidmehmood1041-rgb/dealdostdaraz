import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaEdit, FaTrash, FaExternalLinkAlt, FaSearch } from 'react-icons/fa';
import api, { errMsg } from '../../api.js';
import Loader from '../../components/Loader.jsx';
import Pagination from '../../components/Pagination.jsx';
import { formatPKR, onImgError } from '../../utils/format.js';

export default function AdminProducts() {
  const [data, setData] = useState(null);
  const [cats, setCats] = useState([]);
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => { api.get('/categories', { params: { all: true } }).then(({ data: d }) => setCats(d)).catch(() => {}); }, []);

  const load = useCallback(() => {
    api.get('/products', {
      params: { admin: true, q: search || undefined, category: category || undefined, page, limit: 20 },
    }).then(({ data: d }) => setData(d)).catch((e) => toast.error(errMsg(e)));
  }, [search, category, page]);

  useEffect(() => { load(); }, [load]);

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.title}"? This also deletes its reviews.`)) return;
    try { await api.delete(`/products/${p._id}`); toast.success('Product deleted'); load(); } catch (e) { toast.error(errMsg(e)); }
  };

  const toggle = async (p, field) => {
    try { await api.put(`/products/${p._id}`, { [field]: !p[field] }); load(); } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div>
      <div className="admin-head">
        <h1>Products {data && <small className="muted">({data.total})</small>}</h1>
        <Link to="/admin/products/new" className="btn btn-primary">+ Add Product</Link>
      </div>
      <div className="admin-filters">
        <form onSubmit={(e) => { e.preventDefault(); setPage(1); setSearch(q); }} className="admin-search">
          <input placeholder="Search products…" value={q} onChange={(e) => setQ(e.target.value)} />
          <button type="submit" className="btn btn-primary btn-sm"><FaSearch /></button>
        </form>
        <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
          <option value="">All categories</option>
          {cats.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
      </div>
      {!data ? <Loader /> : (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr><th>Product</th><th>Category</th><th>Price (PKR)</th><th>Clicks</th><th>Featured</th><th>Active</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {data.products.map((p) => (
                <tr key={p._id}>
                  <td className="cell-product">
                    <img src={p.images?.[0]} alt="" onError={onImgError} />
                    <div>
                      <Link to={`/admin/products/${p._id}/edit`}>{p.title}</Link>
                      <a href={p.affiliateLink} target="_blank" rel="noopener noreferrer" className="aff-link" title={p.affiliateLink}>
                        <FaExternalLinkAlt size={10} /> Affiliate link
                      </a>
                    </div>
                  </td>
                  <td>{p.category?.name || '—'}</td>
                  <td>{formatPKR(p.price)}{p.originalPrice > p.price && <><br /><s className="muted">{formatPKR(p.originalPrice)}</s></>}</td>
                  <td>{p.clicks}</td>
                  <td><input type="checkbox" checked={p.isFeatured} onChange={() => toggle(p, 'isFeatured')} aria-label="Featured" /></td>
                  <td><input type="checkbox" checked={p.isActive} onChange={() => toggle(p, 'isActive')} aria-label="Active" /></td>
                  <td className="actions">
                    <Link to={`/admin/products/${p._id}/edit`} className="icon-btn" title="Edit"><FaEdit /></Link>
                    <button type="button" className="icon-btn danger" onClick={() => remove(p)} title="Delete"><FaTrash /></button>
                  </td>
                </tr>
              ))}
              {data.products.length === 0 && <tr><td colSpan={7} className="center muted">No products found</td></tr>}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}
    </div>
  );
}
