import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaTrash } from 'react-icons/fa';
import api, { errMsg } from '../../api.js';
import Loader from '../../components/Loader.jsx';
import Pagination from '../../components/Pagination.jsx';
import StarRating from '../../components/StarRating.jsx';
import { formatDate } from '../../utils/format.js';

export default function AdminReviews() {
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);

  const load = useCallback(() => {
    api.get('/reviews', { params: { page } }).then(({ data: d }) => setData(d)).catch((e) => toast.error(errMsg(e)));
  }, [page]);
  useEffect(() => { load(); }, [load]);

  const remove = async (r) => {
    if (!window.confirm('Delete this review?')) return;
    try { await api.delete(`/reviews/${r._id}`); toast.success('Review deleted'); load(); } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div>
      <div className="admin-head"><h1>Reviews {data && <small className="muted">({data.total})</small>}</h1></div>
      {!data ? <Loader /> : (
        <div className="card table-wrap">
          <table className="table">
            <thead><tr><th>Product</th><th>User</th><th>Rating</th><th>Review</th><th>Date</th><th /></tr></thead>
            <tbody>
              {data.reviews.map((r) => (
                <tr key={r._id}>
                  <td>{r.product ? <Link to={`/product/${r.product.slug}`} target="_blank">{r.product.title}</Link> : '—'}</td>
                  <td>{r.name}</td>
                  <td><StarRating value={r.rating} size={12} /></td>
                  <td className="cell-desc">{r.title && <b>{r.title}: </b>}{r.comment}</td>
                  <td>{formatDate(r.createdAt)}</td>
                  <td><button type="button" className="icon-btn danger" onClick={() => remove(r)}><FaTrash /></button></td>
                </tr>
              ))}
              {data.reviews.length === 0 && <tr><td colSpan={6} className="center muted">No reviews yet</td></tr>}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}
    </div>
  );
}
