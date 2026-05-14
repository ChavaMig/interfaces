export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  const pages: number[] = [];
  for (let i = 1; i <= totalPages; i++) {
    pages.push(i);
  }

  return (
    <div style={{ display: "flex", justifyContent: "center", gap: "6px", marginTop: "24px", flexWrap: "wrap" }}>
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        style={{
          padding: "8px 14px",
          borderRadius: "8px",
          border: "1px solid #374151",
          background: currentPage === 1 ? "#111827" : "#1a1d2e",
          color: currentPage === 1 ? "#4b5563" : "#e5e7eb",
          cursor: currentPage === 1 ? "default" : "pointer",
        }}
      >
        Anterior
      </button>

      {pages.map((page) => (
        <button
          key={page}
          onClick={() => onPageChange(page)}
          style={{
            padding: "8px 14px",
            borderRadius: "8px",
            border: page === currentPage ? "1px solid #3b82f6" : "1px solid #374151",
            background: page === currentPage ? "#3b82f6" : "#1a1d2e",
            color: "#e5e7eb",
            cursor: "pointer",
            fontWeight: page === currentPage ? 700 : 400,
          }}
        >
          {page}
        </button>
      ))}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        style={{
          padding: "8px 14px",
          borderRadius: "8px",
          border: "1px solid #374151",
          background: currentPage === totalPages ? "#111827" : "#1a1d2e",
          color: currentPage === totalPages ? "#4b5563" : "#e5e7eb",
          cursor: currentPage === totalPages ? "default" : "pointer",
        }}
      >
        Siguiente
      </button>
    </div>
  );
}
