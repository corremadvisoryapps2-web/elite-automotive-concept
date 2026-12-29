import { useId } from "react";

/** McQueen's own little car in the logo's blue and red: an original drawing, seen from the front, with headlights for eyes. */
export function McQueenCar({ className = "" }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 240 170" className={className} aria-hidden="true" focusable="false">
      <defs>
      <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5fdcff"/><stop offset=".4" stopColor="#0fb0ea"/><stop offset="1" stopColor="#0567ad"/></linearGradient>
      <linearGradient id={`${id}h`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9beaff"/><stop offset="1" stopColor="#17b4ec"/></linearGradient>
      <linearGradient id={`${id}r`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff5a5f"/><stop offset="1" stopColor="#d0202c"/></linearGradient>
      <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2b5f7d"/><stop offset=".5" stopColor="#0c2536"/><stop offset="1" stopColor="#06131d"/></linearGradient>
      <radialGradient id={`${id}i`} cx=".5" cy=".6" r=".6"><stop offset="0" stopColor="#25c3f7"/><stop offset="1" stopColor="#04588f"/></radialGradient>
      </defs>
      <ellipse cx="120" cy="160" rx="106" ry="8" fill="#000" opacity=".4"/>
      <rect x="22" y="104" width="42" height="57" rx="13" fill="#11161b"/><rect x="176" y="104" width="42" height="57" rx="13" fill="#11161b"/>
      <path d="M27 118h7v30h-7zM206 118h7v30h-7z" fill="#2c353d"/>
      <g className="mcq-body">
      <path d="M52 36h136l10-10c4 0 6 3 5 7l-5 13H42l-5-13c-1-4 1-7 5-7z" fill={`url(#${id}r)`}/><path d="M66 44h12v18H66zM162 44h12v18h-12z" fill="#0a3553"/>
      <path d="M58 78C66 46 78 30 96 27c16-2 32-2 48 0 18 3 30 19 38 51z" fill={`url(#${id}b)`}/>
      <path d="M69 76c7-24 16-36 30-38 14-2 28-2 42 0 14 2 23 14 30 38z" fill={`url(#${id}g)`}/>
      <path d="M88 44c-7 6-11 17-14 32h20c2-14 7-26 15-37-8 0-15 1-21 5z" fill="#fff" opacity=".26"/><path d="M118 38h9c-8 11-13 24-15 38h-7c2-14 6-27 13-38z" fill="#fff" opacity=".16"/>
      <path d="M50 60l-22-3c-9-1-13 4-12 10s6 10 13 10h22zM190 60l22-3c9-1 13 4 12 10s-6 10-13 10h-22z" fill={`url(#${id}r)`}/>
      <path d="M60 70c20-5 100-5 120 0 28 4 46 20 48 46l1 14c0 12-8 18-20 18H31c-12 0-20-6-20-18l1-14c2-26 20-42 48-46z" fill={`url(#${id}b)`}/>
      <path d="M64 73c20-4 92-4 112 0 10 6 16 16 18 28-22-9-126-9-148 0 2-12 8-22 18-28z" fill={`url(#${id}h)`} opacity=".75"/>
      <path d="M101 70h13l-3 34H95zM126 70h13l6 34h-16z" fill={`url(#${id}r)`}/>
      <path d="M12 128c22 3 50 3 66 0l12 20H31c-12 0-19-7-19-20zM228 128c-22 3-50 3-66 0l-12 20h59c12 0 19-7 19-20z" fill="#073f69"/>
      <g className="mcq-eyes">
      <path d="M24 108c0-15 13-24 30-24 19 0 33 10 33 24s-13 23-32 23-31-8-31-23zM216 108c0-15-13-24-30-24-19 0-33 10-33 24s13 23 32 23 31-8 31-23z" fill="#fff" stroke="#06314f" strokeWidth="3"/>
      <circle cx="60" cy="108" r="17" fill={`url(#${id}i)`}/><circle cx="180" cy="108" r="17" fill={`url(#${id}i)`}/>
      <circle cx="61" cy="108" r="10" fill="#07121a"/><circle cx="179" cy="108" r="10" fill="#07121a"/>
      <circle cx="67" cy="101" r="5.5" fill="#fff"/><circle cx="185" cy="101" r="5.5" fill="#fff"/><circle cx="54" cy="115" r="2.8" fill="#fff"/><circle cx="172" cy="115" r="2.8" fill="#fff"/>
      </g>
      <path d="M22 97c5-12 17-18 33-18 14 0 26 5 33 14-10-5-20-7-32-7s-24 3-34 11zM218 97c-5-12-17-18-33-18-14 0-26 5-33 14 10-5 20-7 32-7s24 3 34 11z" fill="#0b78bd"/>
      <path d="M94 117c17 5 35 5 52 0 1 15-9 25-26 25s-27-10-26-25z" fill="#3a0a10"/><path d="M97 118c15 4 31 4 46 0l-1 6c-14 3-30 3-44 0z" fill="#fff"/><path d="M106 137c3-6 8-8 14-8s11 2 14 8c-4 3-9 5-14 5s-10-2-14-5z" fill="#ff6b74"/>
      <path d="M74 146h92l8 5c-1 4-4 5-8 5H74c-4 0-7-1-8-5z" fill={`url(#${id}r)`}/>
      </g>
    </svg>
  );
}
