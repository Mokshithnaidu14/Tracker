// [PAGINATION] Prev / Next buttons with "Page X of Y"
export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null; // nothing to page through
  return (
    <div className="pagination">
      <button className="btn" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        ← Prev
      </button>
      <span>Page {page} of {totalPages}</span>
      <button className="btn" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
        Next →
      </button>
    </div>
  );
}