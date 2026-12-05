import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FaEdit, FaTrash } from 'react-icons/fa';
import api, { errMsg } from '../../api.js';
import ImageUpload from '../../components/ImageUpload.jsx';
import Loader from '../../components/Loader.jsx';
import { onImgError } from '../../utils/format.js';

const EMPTY = { name: '', description: '', image: '', icon: '', order: 0, isActive: true };

export default function AdminCategories() {
  const [cats, setCats] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);

  const load = () => api.get('/categories', { params: { all: true } }).then(({ data }) => setCats(data)).catch((e) => toast.error(errMsg(e)));
  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const reset = () => { setForm(EMPTY); setEditId(null); };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Category name is required'); return; }
    const payload = {
      name: form.name.trim(), description: form.description, image: form.image, icon: form.icon, order: Number(form.order) || 0, isActive: form.isActive,
    };
    try {
      if (editId) await api.put(`/categories/${editId}`, payload);
      else await api.post('/categories', payload);
      toast.success(editId ? 'Category updated' : 'Category added');
      reset(); load();
    } catch (err) { toast.error(errMsg(err)); }
  };

  const edit = (c) => {
    setEditId(c._id);
    setForm({ name: c.name, description: c.description || '', image: c.image || '', icon: c.icon || '', order: c.order || 0, isActive: c.isActive });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (c) => {
    if (!window.confirm(`Delete category "${c.name}"?`)) return;
    try { await api.delete(`/categories/${c._id}`); toast.success('Category deleted'); load(); } catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <div>
      <div className="admin-head"><h1>Categories</h1></div>
      <form className="card admin-form" onSubmit={submit}>
        <h3>{editId ? 'Edit category' : 'Add new category'}</h3>
        <div className="form-row">
          <label>Name*<input value={form.name} onChange={set('name')} placeholder="e.g. Mobiles & Tablets" /></label>
          <label className="narrow">Icon (emoji)<input value={form.icon} onChange={set('icon')} placeholder="📱" maxLength={4} /></label>
          <label className="narrow">Order<input type="number" value={form.order} onChange={set('order')} /></label>
        </div>
        <label>Description<textarea rows={2} value={form.description} onChange={set('description')} maxLength={500} /></label>
        <label>Image<ImageUpload value={form.image} onChange={(url) => setForm({ ...form, image: url })} /></label>
        <label className="checkbox"><input type="checkbox" checked={form.isActive} onChange={set('isActive')} /> Active</label>
        <div className="btn-row">
          <button type="submit" className="btn btn-primary">{editId ? 'Update Category' : 'Add Category'}</button>
          {editId && <button type="button" className="btn btn-outline" onClick={reset}>Cancel</button>}
        </div>
      </form>

      {!cats ? <Loader /> : (
        <div className="card table-wrap">
          <table className="table">
            <thead><tr><th>Category</th><th>Description</th><th>Products</th><th>Order</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {cats.map((c) => (
                <tr key={c._id}>
                  <td className="cell-product"><img src={c.image} alt="" onError={onImgError} /><span>{c.icon} {c.name}</span></td>
                  <td className="cell-desc">{c.description}</td>
                  <td>{c.productCount}</td>
                  <td>{c.order}</td>
                  <td><span className={`pill ${c.isActive ? 'pill-green' : 'pill-gray'}`}>{c.isActive ? 'Active' : 'Hidden'}</span></td>
                  <td className="actions">
                    <button type="button" className="icon-btn" onClick={() => edit(c)} title="Edit"><FaEdit /></button>
                    <button type="button" className="icon-btn danger" onClick={() => remove(c)} title="Delete"><FaTrash /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
