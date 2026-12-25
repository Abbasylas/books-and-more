/** The open book from the shop's logo. */
export function Mark() {
  const page = "M421.500 284C410 268 392 257 372 247L303 213V408L396 446C408 450 417 456 421.500 466";
  return (
    <svg viewBox="240 200 363 312" className="mark" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="20" strokeLinejoin="round">
        <path d={page} />
        <path d={page} transform="matrix(-1 0 0 1 843 0)" />
        <path d="M421.500 284V466" />
      </g>
      <path fill="currentColor" d="M248 262H272V466H571V262H595V492H446C445 502 435 508 421.500 508S398 502 397 492H248Z" />
    </svg>
  );
}
