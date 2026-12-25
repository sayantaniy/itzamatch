export function AuthPending({ message }: { message: string }) {
  return (
    <div className="auth-pending" role="status" aria-live="polite">
      <span className="loading-spinner" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
