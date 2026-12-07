import Link from "next/link";

export function BrandMark({ href = "/" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2.5 text-ink hover:opacity-85 transition-opacity duration-150 ease-unslop"
    >
      {/* Flat solid geometric ledger-arch glyph — no gradient tile, no glow */}
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="2"
          y="3"
          width="20"
          height="18"
          rx="3"
          stroke="#1F1B16"
          strokeWidth="1.6"
        />
        <path
          d="M8 16V11.5C8 9.29086 9.79086 7.5 12 7.5C14.2091 7.5 16 9.29086 16 11.5V16"
          stroke="#9E401C"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path
          d="M6 16H18"
          stroke="#1F1B16"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <span className="text-[17px] font-medium tracking-[-0.01em] text-ink leading-none">
        QurbanTrack
      </span>
    </Link>
  );
}

