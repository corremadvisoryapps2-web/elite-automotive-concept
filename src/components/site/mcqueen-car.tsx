import { useId } from "react";

/** McQueen's own little car: an original drawing, seen from the front, with headlights for eyes. */
export function McQueenCar({ className = "" }: { className?: string }) {
  const id = useId(), body = `${id}b`, glass = `${id}g`;
  return (
    <svg viewBox="0 0 200 168" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={body} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff8a2b" /><stop offset=".55" stopColor="#fb4f1c" /><stop offset="1" stopColor="#d92a1c" /></linearGradient>
        <linearGradient id={glass} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#bfeefc" /><stop offset=".5" stopColor="#4cc4e8" /><stop offset="1" stopColor="#1b7fa8" /></linearGradient>
      </defs>
      <ellipse cx="100" cy="158" rx="80" ry="8" fill="#000" opacity=".35" />
      <rect x="24" y="112" width="34" height="46" rx="13" fill="#15181c" /><rect x="142" y="112" width="34" height="46" rx="13" fill="#15181c" />
      <g className="mcq-body">
        {/* roof and window */}
        <path d="M46 72C50 34 62 14 100 14s50 20 54 58z" fill={`url(#${body})`} />
        <path d="M92 14.3h16l3 14H89z" fill="#fff" />
        <path d="M58 70c3-26 13-40 42-40s39 14 42 40z" fill={`url(#${glass})`} />
        <path d="M74 36c-8 6-12 18-13 34h16c1-16 4-28 12-38-6 0-11 1-15 4z" fill="#fff" opacity=".4" />
        {/* mirrors */}
        <rect x="20" y="58" width="26" height="17" rx="8.5" fill={`url(#${body})`} /><rect x="154" y="58" width="26" height="17" rx="8.5" fill={`url(#${body})`} />
        {/* body */}
        <path d="M42 68h116c18 0 28 14 28 36v16c0 14-8 22-22 22H36c-14 0-22-8-22-22v-16c0-22 10-36 28-36z" fill={`url(#${body})`} />
        <path d="M44 72h112c10 0 17 4 21 12H23c4-8 11-12 21-12z" fill="#fff" opacity=".22" />
        <path d="M86 68h28l5 30H81z" fill="#fff" />
        {/* headlight eyes */}
        <g className="mcq-eyes">
          <circle cx="52" cy="101" r="22" fill="#fff" /><circle cx="148" cy="101" r="22" fill="#fff" />
          <circle cx="56" cy="102" r="13" fill="#15181c" /><circle cx="144" cy="102" r="13" fill="#15181c" />
          <circle cx="61" cy="96.5" r="5" fill="#fff" /><circle cx="149" cy="96.5" r="5" fill="#fff" /><circle cx="51.5" cy="107.5" r="2.5" fill="#fff" /><circle cx="139.5" cy="107.5" r="2.5" fill="#fff" />
        </g>
        {/* smile, cheeks and bumper */}
        <path d="M80 111h40c0 13-8 20-20 20s-20-7-20-20z" fill="#5c0f10" /><path d="M88 126c3-4 7-6 12-6s9 2 12 6c-3 3-7 5-12 5s-9-2-12-5z" fill="#ff8f86" />
        <circle cx="30" cy="127" r="6" fill="#ffd166" /><circle cx="170" cy="127" r="6" fill="#ffd166" />
      </g>
    </svg>
  );
}
