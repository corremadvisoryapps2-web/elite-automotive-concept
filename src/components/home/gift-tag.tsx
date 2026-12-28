/** The free gift offer as a big gift tag hanging on a ribbon. Uses the words of the free gift slide, so both always match. */
export function GiftTag({ heading, body }: { heading: string; body: string }) {
  // "Free gift worth ₹500" becomes small words with a very large amount.
  const [before, amount, after] = heading.replace(/\s+/g, " ").split(/(₹\s?[\d,]+)/);
  return (
    <div className="relative flex justify-center overflow-hidden bg-racing px-5 pb-12 [--u:clamp(0.6rem,min(1vw,calc((100svh-5rem)/46)),1.1rem)] lg:h-[calc(46*var(--u))] lg:pb-0">
      <div className="flex w-[min(82%,24rem)] origin-top flex-col items-center motion-safe:animate-[tag-swing_6s_ease-in-out_infinite] lg:w-[calc(37*var(--u))]">
        <div aria-hidden="true" className="relative z-10 -mb-15 h-28 w-9 shrink-0 bg-metallic shadow-[inset_-9px_0_0_#00557e] sm:h-48 lg:h-[calc(13*var(--u))]" />
        <div className="w-full drop-shadow-[0_24px_28px_#5c0b0e99]">
          <div className="bg-[#fff] text-center text-[#050505] [clip-path:polygon(22%_0,78%_0,100%_17%,100%_100%,0_100%,0_17%)]">
            <div aria-hidden="true" className="flex justify-center pt-8"><span className="h-7 w-16 rounded-full bg-[#050505]" /></div>
            <h2 className="px-5 pt-7 font-heading leading-[0.86] font-bold !text-[#050505] uppercase">
              <span className="block text-[clamp(1.75rem,8.4vw,3rem)] lg:text-[calc(4.5*var(--u))]">{before}</span>
              {amount && <span className="mt-2 block text-[clamp(5rem,27vw,9.5rem)] tracking-tight text-[#c4232a] lg:text-[calc(13.5*var(--u))]">{amount}</span>}
              {after?.trim() && <span className="mt-2 block text-4xl">{after}</span>}
            </h2>
            {body && <p className="mt-5 bg-[#050505] px-3 py-4 text-base font-semibold text-[#fff] sm:text-xl 2xl:text-2xl">{body}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
