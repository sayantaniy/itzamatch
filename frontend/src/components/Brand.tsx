import Link from "next/link";

export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="ItzAmatch home">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M9.3 14.7 7.6 16.4a4 4 0 0 1-5.7-5.7l4-4a4 4 0 0 1 5.7 0" />
          <path d="m14.7 9.3 1.7-1.7a4 4 0 0 1 5.7 5.7l-4 4a4 4 0 0 1-5.7 0" />
          <path d="m8.5 15.5 7-7" />
        </svg>
      </span>
      <span>ItzAmatch</span>
    </Link>
  );
}
