import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaPlus, FaTrash, FaLink, FaExternalLinkAlt } from 'react-icons/fa';
import api, { errMsg } from '../../api.js';
import Loader from '../../components/Loader.jsx';
import ImageUpload from '../../components/ImageUpload.jsx';
import { discountOf, formatPKR } from '../../utils/format.js';

const EMPTY = {
  title: '', category: '', brand: '', price: '', originalPrice: '', affiliateLink: '',
  images: [''], shortDescription: '', description: '', highlights: '', tags: '',
  specifications: [{ key: '', value: '' }],
  isFeatured: false, isActive: true, inStock: true, freeDelivery: false, metaTitle: '', metaDescription: '',
};

const isDarazUrl = (u) => {
  try {
    const url = new URL(u);
    return /^https?:$/.test(url.protocol) && /(^|\.)daraz\.(pk|com|lk|com\.bd|com\.np|com\.mm)$/.test(url.hostname);
  } catch { return false; }
};

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/categories', { params: { all: true } }).then(({ data }) => setCats(data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!id) { setForm(EMPTY); return; }
    api.get(`/products/${id}`)
      .then(({ data: p }) => setForm({
        ...EMPTY,
        ...p,
        category: p.category?._id || p.category,
        originalPrice: p.originalPrice || '',
        images: p.images?.length ? p.images : [''],
        highlights: (p.highlights || []).join('\n'),
        tags: (p.tags || []).join(', '),
        specifications: p.specifications?.length ? p.specifications.map(({ key, value }) => ({ key, value })) : [{ key: '', value: '' }],
      }))
      .catch((e) => { toast.error(errMsg(e)); navigate('/admin/products'); })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const setImage = (i, url) => setForm({ ...form, images: form.images.map((x, j) => (j === i ? url : x)) });
  const setSpec = (i, k, v) => setForm({ ...form, specifications: form.specifications.map((s, j) => (j === i ? { ...s, [k]: v } : s)) });

  const submit = async (e) => {
    e.preventDefault();
    const images = form.images.map((s) => s.trim()).filter(Boolean);
    if (!form.title.trim()) return toast.error('Product title is required');
    if (!form.category) return toast.error('Please choose a category');
    if (form.price === '' || Number(form.price) < 0) return toast.error('Please enter a valid price in PKR');
    if (!images.length) return toast.error('Add at least one product image');
    if (!isDarazUrl(form.affiliateLink.trim())) return toast.error('Enter a valid Daraz affiliate link (https://s.daraz.pk/...)');

    const payload = {
      ...form,
      title: form.title.trim(),
      affiliateLink: form.affiliateLink.trim(),
      price: Number(form.price),
      originalPrice: Number(form.originalPrice) || 0,
      brand: form.brand.trim() || 'No Brand',
      images,
      highlights: form.highlights.split('\n').map((s) => s.trim()).filter(Boolean),
      specifications: form.specifications.filter((s) => s.key.trim() && s.value.trim()),
    };
    ['_id', 'slug', 'rating', 'numReviews', 'clicks', 'views', 'createdAt', 'updatedAt', 'discount', 'id', '__v'].forEach((k) => delete payload[k]);

    setSaving(true);
    try {
      if (id) await api.put(`/products/${id}`, payload);
      else await api.post('/products', payload);
      toast.success(id ? 'Product updated' : 'Product added');
      navigate('/admin/products');
    } catch (err) { toast.error(errMsg(err)); } finally { setSaving(false); }
    return undefined;
  };

  if (loading) return <Loader />;
  const off = discountOf(Number(form.price), Number(form.originalPrice));
  const linkOk = form.affiliateLink && isDarazUrl(form.affiliateLink.trim());

  return (
    <div>
      <div className="admin-head">
        <h1>{id ? 'Edit Product' : 'Add New Product'}</h1>
        <Link to="/admin/products" className="btn btn-outline">Back to products</Link>
      </div>
      <form className="product-form" onSubmit={submit}>
        <div className="form-main">
          <div className="card">
            <h3>Basic information</h3>
            <label>Product title*<input value={form.title} onChange={set('title')} placeholder="e.g. Infinix Hot 50 8GB 256GB" maxLength={200} /></label>
            <div className="form-row">
              <label>Category*
                <select value={form.category} onChange={set('category')}>
                  <option value="">Select category</option>
                  {cats.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </label>
              <label>Brand<input value={form.brand} onChange={set('brand')} placeholder="e.g. Samsung" /></label>
            </div>
            <div className="form-row">
              <label>Sale price (PKR)*<input type="number" min="0" value={form.price} onChange={set('price')} placeholder="e.g. 37999" /></label>
              <label>Original price (PKR)<input type="number" min="0" value={form.originalPrice} onChange={set('originalPrice')} placeholder="e.g. 44999" /></label>
            </div>
            {form.price !== '' && (
              <p className="muted small">Shown as <b>{formatPKR(form.price)}</b>{off > 0 && <> with <b className="accent">-{off}%</b> discount</>}</p>
            )}
          </div>

          <div className="card affiliate-card">
            <h3><FaLink /> Daraz affiliate link*</h3>
            <p className="muted small">Paste your affiliate link from the Daraz Affiliate Portal. Every “Buy Now” click on this product sends the buyer to Daraz through this link.</p>
            <input value={form.affiliateLink} onChange={set('affiliateLink')} placeholder="https://s.daraz.pk/s.xxxxx" className={form.affiliateLink && !linkOk ? 'invalid' : ''} />
            {form.affiliateLink && (linkOk
              ? <a href={form.affiliateLink} target="_blank" rel="noopener noreferrer" className="small"><FaExternalLinkAlt size={10} /> Test link</a>
              : <small className="text-error">Link must be a daraz.pk URL</small>)}
          </div>

          <div className="card">
            <h3>Images*</h3>
            <p className="muted small">First image is the main image. You can paste Daraz image URLs or upload from your computer.</p>
            {form.images.map((img, i) => (
              <div className="row-with-remove" key={i}>
                <ImageUpload value={img} onChange={(url) => setImage(i, url)} />
                {form.images.length > 1 && (
                  <button type="button" className="icon-btn danger" onClick={() => setForm({ ...form, images: form.images.filter((_, j) => j !== i) })} aria-label="Remove image"><FaTrash /></button>
                )}
              </div>
            ))}
            {form.images.length < 8 && (
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setForm({ ...form, images: [...form.images, ''] })}><FaPlus /> Add image</button>
            )}
          </div>

          <div className="card">
            <h3>Description</h3>
            <label>Short description<input value={form.shortDescription} onChange={set('shortDescription')} maxLength={300} placeholder="One line summary shown near the price" /></label>
            <label>Full description<textarea rows={6} value={form.description} onChange={set('description')} placeholder="Write your product review / recommendation…" /></label>
            <label>Highlights (one per line)<textarea rows={4} value={form.highlights} onChange={set('highlights')} placeholder={'8GB RAM + 256GB storage\n5000mAh battery'} /></label>
          </div>

          <div className="card">
            <h3>Specifications</h3>
            {form.specifications.map((s, i) => (
              <div className="form-row spec-row" key={i}>
                <input placeholder="Name (e.g. RAM)" value={s.key} onChange={(e) => setSpec(i, 'key', e.target.value)} />
                <input placeholder="Value (e.g. 8GB)" value={s.value} onChange={(e) => setSpec(i, 'value', e.target.value)} />
                <button type="button" className="icon-btn danger" onClick={() => setForm({ ...form, specifications: form.specifications.filter((_, j) => j !== i) })} aria-label="Remove"><FaTrash /></button>
              </div>
            ))}
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setForm({ ...form, specifications: [...form.specifications, { key: '', value: '' }] })}><FaPlus /> Add specification</button>
          </div>
        </div>

        <div className="form-side">
          <div className="card">
            <h3>Visibility</h3>
            <label className="checkbox"><input type="checkbox" checked={form.isActive} onChange={set('isActive')} /> Active (visible on website)</label>
            <label className="checkbox"><input type="checkbox" checked={form.isFeatured} onChange={set('isFeatured')} /> Featured in Top Deals</label>
            <label className="checkbox"><input type="checkbox" checked={form.inStock} onChange={set('inStock')} /> In stock</label>
            <label className="checkbox"><input type="checkbox" checked={form.freeDelivery} onChange={set('freeDelivery')} /> Free delivery badge</label>
          </div>
          <div className="card">
            <h3>SEO</h3>
            <label>Tags (comma separated)<input value={form.tags} onChange={set('tags')} placeholder="mobile, infinix, 5g" /></label>
            <label>Meta title<input value={form.metaTitle} onChange={set('metaTitle')} maxLength={70} /></label>
            <label>Meta description<textarea rows={3} value={form.metaDescription} onChange={set('metaDescription')} maxLength={160} /></label>
          </div>
          <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={saving}>{saving ? 'Saving…' : id ? 'Update Product' : 'Publish Product'}</button>
        </div>
      </form>
    </div>
  );
}
