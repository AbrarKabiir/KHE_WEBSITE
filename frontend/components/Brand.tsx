export function Mark() {
  return (
    <svg
      className="brand-mark"
      viewBox="0 0 52 52"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 42h42M9 46h34M19 42V25l8-5 8 5v17M23 42V29h8v13M17 26l10-7 10 7M7 42V29m0 5-4-4m4-1 4-5m-4 1V15M44 42V28m0 4 4-4m-4 0-4-5m4 2V14" />
      <path d="M5 29c-5-2-4-7-1-9-3-3-1-8 2-8-1-4 1-7 3-8 2 2 3 5 2 8 4 2 4 6 2 8 3 4 0 9-4 10m32-2c-4-1-5-5-2-8-3-3-2-7 1-8-1-4 1-7 3-9 3 2 4 6 3 9 4 2 5 6 2 9 3 3 2 7-2 9" />
      <path d="M16 18l11-9 11 9M22 15v7m10-7v7" />
    </svg>
  );
}
export default function Brand() {
  return (
    <span className="brand">
      <Mark />
      <span className="wordmark">
        KHE<span>Kallyanpur Housing Estate</span>
      </span>
    </span>
  );
}
