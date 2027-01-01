export function ErrorMessage({ message }) {
  return message ? <p className="error" role="alert">{message}</p> : null;
}

export function Loading() {
  return <p className="muted">Loading…</p>;
}
