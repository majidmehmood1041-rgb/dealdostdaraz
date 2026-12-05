import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaTrash, FaUserCircle } from 'react-icons/fa';
import api, { errMsg } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import StarRating from './StarRating.jsx';
import Pagination from './Pagination.jsx';
import { formatDate } from '../utils/format.js';

export default function Reviews({ product, onChange }) {
  const { user, isAdmin } = useAuth();
  const [data, setData] = useState({ reviews: [], total: 0, pages: 0, page: 1, distribution: {} });
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState('recent');
  const [form, setForm] = useState({ rating: 0, title: '', comment: '' });
  const [sending, setSending] = useState(false);

  const load = useCallback(() => {
    api.get(`/reviews/product/${product._id}`, { params: { page, sort } })
      .then(({ data: d }) => setData(d))
      .catch(() => {});
  }, [product._id, page, sort]);

  useEffect(() => { load(); }, [load]);

  const alreadyReviewed = user && data.reviews.some((r) => r.user === user._id);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.rating) { toast.error('Please select a star rating'); return; }
    if (form.comment.trim().length < 5) { toast.error('Please write a few words about the product'); return; }
    setSending(true);
    try {
      await api.post(`/reviews/product/${product._id}`, form);
      toast.success('Thank you for your review!');
      setForm({ rating: 0, title: '', comment: '' });
      setPage(1);
      load();
      onChange?.();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setSending(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await api.delete(`/reviews/${id}`);
      toast.success('Review deleted');
      load();
      onChange?.();
    } catch (err) { toast.error(errMsg(err)); }
  };

  const total = data.total || 0;

  return (
    <section className="reviews" id="reviews">
      <h2 className="reviews-title">Ratings &amp; Reviews of {product.title}</h2>
      <div className="reviews-summary">
        <div className="reviews-score">
          <div className="score"><b>{product.rating?.toFixed(1) || '0.0'}</b><span>/5</span></div>
          <StarRating value={product.rating} size={22} />
          <div className="muted">{product.numReviews} Ratings</div>
        </div>
        <div className="reviews-bars">
          {[5, 4, 3, 2, 1].map((s) => {
            const c = data.distribution?.[s] || 0;
            return (
              <div className="bar-row" key={s}>
                <StarRating value={s} size={12} />
                <div className="bar"><span style={{ width: total ? `${(c / total) * 100}%` : 0 }} /></div>
                <span className="bar-count">{c}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="review-form-box">
        {!user ? (
          <p>Please <Link to="/login" state={{ from: window.location.pathname }}>log in</Link> to write a review.</p>
        ) : alreadyReviewed ? (
          <p className="muted">You have already reviewed this product. Thank you!</p>
        ) : (
          <form className="review-form" onSubmit={submit}>
            <h3>Write a Review</h3>
            <div className="review-rating-input">
              <span>Your rating:</span>
              <StarRating value={form.rating} size={24} onChange={(r) => setForm({ ...form, rating: r })} />
            </div>
            <input placeholder="Review title (optional)" maxLength={100} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <textarea placeholder="Share your experience with this product…" rows={4} maxLength={1500} value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} />
            <button type="submit" className="btn btn-primary" disabled={sending}>{sending ? 'Submitting…' : 'Submit Review'}</button>
          </form>
        )}
      </div>

      <div className="reviews-list-head">
        <h3>Product Reviews</h3>
        <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
          <option value="recent">Most Recent</option>
          <option value="rating">Highest Rating</option>
        </select>
      </div>

      {data.reviews.length === 0 ? <p className="muted">No reviews yet. Be the first to review this product.</p> : (
        <ul className="reviews-list">
          {data.reviews.map((r) => (
            <li key={r._id} className="review">
              <div className="review-top">
                <StarRating value={r.rating} size={14} />
                <span className="muted">{formatDate(r.createdAt)}</span>
              </div>
              <div className="review-author"><FaUserCircle /> {r.name} <span className="verified">Verified</span></div>
              {r.title && <h4>{r.title}</h4>}
              <p>{r.comment}</p>
              {(isAdmin || r.user === user?._id) && (
                <button type="button" className="link-danger" onClick={() => remove(r._id)}><FaTrash /> Delete</button>
              )}
            </li>
          ))}
        </ul>
      )}
      <Pagination page={data.page} pages={data.pages} onChange={setPage} />
    </section>
  );
}
