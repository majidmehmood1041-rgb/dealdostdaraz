import { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { FaTrash, FaSearch } from 'react-icons/fa';
import api, { errMsg } from '../../api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import Loader from '../../components/Loader.jsx';
import Pagination from '../../components/Pagination.jsx';
import { formatDate } from '../../utils/format.js';

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [data, setData] = useState(null);
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const load = useCallback(() => {
    api.get('/admin/users', { params: { q: search || undefined, page } }).then(({ data: d }) => setData(d)).catch((e) => toast.error(errMsg(e)));
  }, [search, page]);
  useEffect(() => { load(); }, [load]);

  const update = async (u, changes) => {
    try { await api.put(`/admin/users/${u._id}`, changes); toast.success('User updated'); load(); } catch (e) { toast.error(errMsg(e)); }
  };
  const remove = async (u) => {
    if (!window.confirm(`Delete ${u.name}? Their reviews will also be deleted.`)) return;
    try { await api.delete(`/admin/users/${u._id}`); toast.success('User deleted'); load(); } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div>
      <div className="admin-head"><h1>Users {data && <small className="muted">({data.total})</small>}</h1></div>
      <form onSubmit={(e) => { e.preventDefault(); setPage(1); setSearch(q); }} className="admin-search">
        <input placeholder="Search by name or email…" value={q} onChange={(e) => setQ(e.target.value)} />
        <button type="submit" className="btn btn-primary btn-sm"><FaSearch /></button>
      </form>
      {!data ? <Loader /> : (
        <div className="card table-wrap">
          <table className="table">
            <thead><tr><th>Name</th><th>Email</th><th>Joined</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {data.users.map((u) => {
                const self = u._id === me._id;
                return (
                  <tr key={u._id}>
                    <td>{u.name}{self && <span className="pill pill-gray">You</span>}</td>
                    <td>{u.email}</td>
                    <td>{formatDate(u.createdAt)}</td>
                    <td>
                      <select value={u.role} disabled={self} onChange={(e) => update(u, { role: e.target.value })}>
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td>
                      <button type="button" disabled={self} className={`pill ${u.isBlocked ? 'pill-red' : 'pill-green'}`} onClick={() => update(u, { isBlocked: !u.isBlocked })}>
                        {u.isBlocked ? 'Blocked' : 'Active'}
                      </button>
                    </td>
                    <td className="actions">
                      {!self && <button type="button" className="icon-btn danger" onClick={() => remove(u)}><FaTrash /></button>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pagination page={data.page} pages={data.pages} onChange={setPage} />}
    </div>
  );
}
