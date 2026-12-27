/** The free gift offer as a big gift tag hanging on a ribbon. Uses the words of the free gift slide, so both always match. */
export function GiftTag({ heading, body }: { heading: string; body: string }) {
  // "Free gift worth ₹500" becomes small words with a very large amount.
  const [before, amount, after] = heading.replace(/\s+/g, " ").split(/(₹\s?[\d,]+)/);
  return (
    <div className="relative flex justify-center overflow-hidden bg-racing px-5 pb-16 lg:h-[clamp(38rem,46vw,50rem)]">
      <div className="flex w-[min(100%,27rem)] origin-top flex-col items-center motion-safe:animate-[tag-swing_6s_ease-in-out_infinite] lg:w-[clamp(27rem,37vw,43rem)]">
        <div aria-hidden="true" className="relative z-10 -mb-15 h-40 w-9 shrink-0 bg-metallic shadow-[inset_-9px_0_0_#00557e] sm:h-48 lg:h-[clamp(9rem,14vw,14rem)]" />
        <div className="w-full drop-shadow-[0_24px_28px_#5c0b0e99]">
          <div className="bg-[#fff] text-center text-[#050505] [clip-path:polygon(22%_0,78%_0,100%_17%,100%_100%,0_100%,0_17%)]">
            <div aria-hidden="true" className="flex justify-center pt-8"><span className="h-7 w-16 rounded-full bg-[#050505]" /></div>
            <h2 className="px-5 pt-7 font-heading leading-[0.86] font-bold !text-[#050505] uppercase">
              <span className="block text-[clamp(2.25rem,10vw,3.5rem)] lg:text-[clamp(3.25rem,4.5vw,5.25rem)]">{before}</span>
              {amount && <span className="mt-2 block text-[clamp(6.5rem,34vw,11.5rem)] tracking-tight text-[#c4232a] lg:text-[clamp(8rem,14vw,16.5rem)]">{amount}</span>}
              {after?.trim() && <span className="mt-2 block text-4xl">{after}</span>}
            </h2>
            {body && <p className="mt-7 bg-[#050505] px-4 py-5 text-lg font-semibold text-[#fff] sm:text-xl 2xl:text-2xl">{body}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
