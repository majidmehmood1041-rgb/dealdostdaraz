import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FaEdit, FaTrash } from 'react-icons/fa';
import api, { errMsg } from '../../api.js';
import ImageUpload from '../../components/ImageUpload.jsx';
import Loader from '../../components/Loader.jsx';
import { onImgError } from '../../utils/format.js';

const EMPTY = { title: '', subtitle: '', image: '', link: '', buttonText: 'Shop Now', order: 0, isActive: true };

export default function AdminBanners() {
  const [list, setList] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);

  const load = () => api.get('/banners', { params: { all: true } }).then(({ data }) => setList(data)).catch((e) => toast.error(errMsg(e)));
  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const reset = () => { setForm(EMPTY); setEditId(null); };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.image) { toast.error('Banner image is required'); return; }
    const payload = { ...form, order: Number(form.order) || 0 };
    ['_id', 'createdAt', 'updatedAt', '__v'].forEach((k) => delete payload[k]);
    try {
      if (editId) await api.put(`/banners/${editId}`, payload);
      else await api.post('/banners', payload);
      toast.success(editId ? 'Banner updated' : 'Banner added');
      reset(); load();
    } catch (err) { toast.error(errMsg(err)); }
  };

  const remove = async (b) => {
    if (!window.confirm('Delete this banner?')) return;
    try { await api.delete(`/banners/${b._id}`); toast.success('Banner deleted'); load(); } catch (err) { toast.error(errMsg(err)); }
  };

  const active = list?.filter((b) => b.isActive).length || 0;

  return (
    <div>
      <div className="admin-head"><h1>Slider Banners</h1></div>
      <p className="muted">The home page slider shows up to 8 active banners (recommended 6–8). Best image size: 1400 × 500 px. Active now: <b>{active}</b></p>
      <form className="card admin-form" onSubmit={submit}>
        <h3>{editId ? 'Edit banner' : 'Add banner'}</h3>
        <label>Image*<ImageUpload value={form.image} onChange={(url) => setForm({ ...form, image: url })} /></label>
        <div className="form-row">
          <label>Title<input value={form.title} onChange={set('title')} placeholder="12.12 Mega Sale" /></label>
          <label>Subtitle<input value={form.subtitle} onChange={set('subtitle')} placeholder="Up to 80% off" /></label>
        </div>
        <div className="form-row">
          <label>Link<input value={form.link} onChange={set('link')} placeholder="/category/mobiles-and-tablets or a Daraz affiliate URL" /></label>
          <label className="narrow">Button text<input value={form.buttonText} onChange={set('buttonText')} /></label>
          <label className="narrow">Order<input type="number" value={form.order} onChange={set('order')} /></label>
        </div>
        <label className="checkbox"><input type="checkbox" checked={form.isActive} onChange={set('isActive')} /> Active</label>
        <div className="btn-row">
          <button type="submit" className="btn btn-primary">{editId ? 'Update Banner' : 'Add Banner'}</button>
          {editId && <button type="button" className="btn btn-outline" onClick={reset}>Cancel</button>}
        </div>
      </form>
      {!list ? <Loader /> : (
        <div className="banner-list">
          {list.map((b) => (
            <div className="card banner-item" key={b._id}>
              <img src={b.image} alt="" onError={onImgError} />
              <div className="banner-item-info">
                <b>{b.title || '(no title)'}</b>
                <span className="muted small">{b.subtitle}</span>
                <span className="small">Order {b.order} · <span className={`pill ${b.isActive ? 'pill-green' : 'pill-gray'}`}>{b.isActive ? 'Active' : 'Hidden'}</span></span>
              </div>
              <div className="actions">
                <button type="button" className="icon-btn" onClick={() => { setEditId(b._id); setForm({ ...EMPTY, ...b }); window.scrollTo({ top: 0, behavior: 'smooth' }); }}><FaEdit /></button>
                <button type="button" className="icon-btn danger" onClick={() => remove(b)}><FaTrash /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
