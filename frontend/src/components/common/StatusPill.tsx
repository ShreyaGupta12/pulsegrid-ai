type StatusPillProps = {
  status: string;
  label?: string;
};

function statusTone(status: string) {
  const value = status.toLowerCase().replaceAll("_", " ");

  if (["active", "present", "approved", "normal", "completed", "receipt"].includes(value)) {
    return "status-pill-success";
  }
  if (["low", "late", "pending", "in progress", "expiring soon"].includes(value)) {
    return "status-pill-warning";
  }
  if (["absent", "on leave", "out of stock", "expired", "rejected", "issue"].includes(value)) {
    return "status-pill-danger";
  }
  return "status-pill-neutral";
}

export default function StatusPill({ status, label }: StatusPillProps) {
  const text = label ?? status.replaceAll("_", " ");

  return (
    <span className={`status-pill ${statusTone(status)}`}>
      <span className="status-pill-dot" aria-hidden="true" />
      {text}
    </span>
  );
}
