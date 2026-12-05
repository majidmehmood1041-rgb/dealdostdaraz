export default function Pagination({ page, pages, onChange }) {
  if (!pages || pages <= 1) return null;
  const list = [];
  for (let i = Math.max(1, page - 2); i <= Math.min(pages, page + 2); i += 1) list.push(i);
  return (
    <nav className="pagination" aria-label="Pagination">
      <button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)}>‹</button>
      {list.map((n) => (
        <button type="button" key={n} className={n === page ? 'active' : ''} onClick={() => onChange(n)}>{n}</button>
      ))}
      <button type="button" disabled={page >= pages} onClick={() => onChange(page + 1)}>›</button>
    </nav>
  );
}
