function StatusBadge({ show }) {
  if (!show) return null;

  return (
    <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
      Unused
    </span>
  );
}

export default StatusBadge;
