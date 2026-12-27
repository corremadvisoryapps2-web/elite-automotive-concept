/** Background of the free gift slide: the whole screen is a wrapped present, with a ribbon and bow. */
export function GiftWrap() {
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden bg-metallic [--bow-x:68%] [--bow-y:30%] lg:[--bow-x:76%] lg:[--bow-y:27%]">
      <div className="absolute inset-y-0 left-(--bow-x) w-[clamp(3.5rem,8vw,8rem)] -translate-x-1/2 bg-[#d3262b]" />
      <div className="absolute inset-x-0 top-(--bow-y) h-[clamp(3.5rem,8vw,8rem)] -translate-y-1/2 bg-[#d3262b]" />
      <svg viewBox="-200 -140 400 300" className="absolute top-(--bow-y) left-(--bow-x) w-[clamp(15rem,34vw,34rem)] -translate-x-1/2 -translate-y-[47%]">
        <path d="M-14 14 L-92 142 L-58 136 L-40 158 L8 26 Z M14 14 L92 142 L58 136 L40 158 L-8 26 Z" fill="#a91a1f" />
        <path d="M0 0 C-40 -96 -128 -132 -172 -92 C-206 -58 -176 40 -128 48 C-84 54 -36 30 0 0 Z M0 0 C40 -96 128 -132 172 -92 C206 -58 176 40 128 48 C84 54 36 30 0 0 Z" fill="#ec3338" />
        <path d="M-18 -4 C-56 -58 -112 -84 -138 -62 C-158 -42 -140 12 -112 18 C-82 24 -46 14 -18 -4 Z M18 -4 C56 -58 112 -84 138 -62 C158 -42 140 12 112 18 C82 24 46 14 18 -4 Z" fill="#a91a1f" />
        <rect x="-28" y="-28" width="56" height="58" rx="12" fill="#ff4a4f" />
      </svg>
      <div className="absolute inset-0 bg-[linear-gradient(0deg,#004a6e_0%,#004a6ef2_38%,transparent_66%)] lg:bg-[linear-gradient(0deg,#004a6ee6_0%,#004a6e99_30%,transparent_62%)]" />
      <div className="absolute inset-x-0 top-0 h-36 bg-[linear-gradient(180deg,#050505b3,transparent)]" />
    </div>
  );
}
