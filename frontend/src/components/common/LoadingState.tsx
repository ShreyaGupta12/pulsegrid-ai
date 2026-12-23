type LoadingStateProps = {
  label: string;
  lines?: number;
};

export default function LoadingState({ label, lines = 3 }: LoadingStateProps) {
  return (
    <div className="loading-state" role="status" aria-label={label}>
      {Array.from({ length: lines }, (_, index) => (
        <div
          key={index}
          className="loading-state-bar"
          style={{ width: `${index === 0 ? 44 : index === 1 ? 82 : 65}%` }}
        />
      ))}
      <span className="sr-only">{label}</span>
    </div>
  );
}
