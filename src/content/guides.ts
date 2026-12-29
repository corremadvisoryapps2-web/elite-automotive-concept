export type Question = [question: string, answer: string];
export type Guide = {
  slug: string; title: string; /** For the browser tab and Google. */ seoTitle: string; description: string;
  /** The short answer at the top. AI assistants and Google often quote this part. */ answer: string;
  published: string; updated: string; body: string; faqs: Question[]; /** Products shown below, and in the price table. */ category: string; prices?: boolean; sources?: { name: string; url: string }[];
};

/** Buying guides at /guides. Text uses the simple formatting of RichText. Keep the facts checkable: no invented tests, numbers or prices. */
export const GUIDES: Guide[] = [
  {
    slug: "what-is-a-valvetronic-exhaust", category: "valvetronic-exhaust-systems", published: "2026-12-28", updated: "2026-12-28",
    title: "What Is a Valvetronic Exhaust and How Does It Work?", seoTitle: "What Is a Valvetronic Exhaust? How It Works",
    description: "A valvetronic exhaust has a remote-controlled valve that changes the sound of your car. How it works, what is in the box, and which cars it suits.",
    answer: "A valvetronic exhaust is a muffler with a valve inside it that you open or close with a remote. With the valve open, exhaust gas takes a more direct path and the sound is fuller. With the valve closed, the gas goes through the silenced path and the car is quieter. A closed valve does not make the exhaust road legal.",
    body: `## How the valve works

The muffler has two ways out for the exhaust gas. One is silenced. The other is more direct, and a round metal flap opens or closes it.

On the systems we sell, the flap is moved by vacuum. A small control box receives the signal from a key-fob remote and sends vacuum through a hose to the valve. You press a button and the sound changes. You do not need to leave your seat.

## What is in the box

Our valvetronic exhausts come with these parts:

- Muffler with the valve built in
- Control box
- Two key-fob remotes
- Vacuum hose
- Power cable

## Valvetronic, free flow or exhaust tip?

These three are often mixed up, but they do different jobs.

- **Valvetronic exhaust:** a full muffler with a valve. You can switch between a fuller and a quieter sound at any time.
- **Free flow muffler:** a full muffler with one sound. Some, like our [HKS free flow muffler](/products/hks-free-flow-muffler-db-killer), have a removable DB killer insert that lowers the sound.
- **Exhaust tip:** the visible end piece only. It changes the look, and the sound stays almost the same.

There is also a [valve kit without a muffler](/products/remote-control-exhaust-valve-kit). It suits cars that keep their present muffler.

## Which cars can use one?

The mufflers are universal, so they are not made for one car only. The supplier recommends most of them for petrol and CNG cars. A fitter joins the muffler to your present pipe, so three things matter:

- The diameter of your exhaust pipe
- The free space under the rear of the car
- The number and position of the openings in your bumper

Cars with exhaust openings on both sides need a T shape layout, such as the [Remus T shape quad setup](/products/remus-valvetronic-exhaust-t-shape).

## Is fitting difficult?

It is a job for an exhaust professional. The muffler is welded or clamped into the pipe, the hose must be kept away from heat, and the control box needs power. Ask the workshop to test the valve in both positions before you leave.

## Before you order

Share your car's brand, model, year, fuel type and pipe diameter with our team. A photo from under the rear of the car helps the most.`,
    faqs: [
      ["Does a valvetronic exhaust increase power?", "Do not buy one only for power. Its purpose is to let you control the sound. Any change in performance depends on the engine and the rest of the exhaust, and we do not promise a figure."],
      ["Can I drive with the valve closed all the time?", "The valve can stay closed for as long as you like, and the car is quieter that way. That is not an approval. The car must meet the noise, emission and vehicle rules in both positions, so ask your RTO before fitting."],
      ["Does it work on diesel cars?", "The supplier recommends most of our valvetronic exhausts for petrol and CNG cars. Ask our team before you order one for a diesel car."],
      ["Is there a warranty?", "Yes. We give a 1 year warranty on every valvetronic exhaust."],
    ],
  },
  {
    slug: "valvetronic-exhaust-price-in-india", category: "valvetronic-exhaust-systems", prices: true, published: "2026-12-28", updated: "2026-12-28",
    title: "Valvetronic Exhaust Price in India", seoTitle: "Valvetronic Exhaust Price in India",
    description: "See our current valvetronic exhaust prices, what changes the cost, what is included, and what to budget for fitting before you buy in India.",
    answer: "The price of a valvetronic exhaust depends mainly on the layout (single tip, dual tip or T shape), the finish of the tips and what comes in the box. Our current prices are in the table below. Fitting is a separate cost that you pay to your workshop.",
    body: `## What changes the price

- **Layout:** a single tip muffler has the fewest parts. A dual tip has more, and a T shape for both sides of the car has the most.
- **Tip finish:** black chrome, burnt blue and carbon finishes take more work than plain chrome.
- **What is included:** check that the control box, remotes, vacuum hose and power cable are part of the price. All of ours include them.

## Costs people forget

- **Fitting:** cutting, welding or clamping at an exhaust workshop. Ask for the price before you start.
- **Pipe work:** a different pipe diameter may need a reducer or an adapter.
- **Shipping:** a muffler is large and heavy, so the charge depends on your location. Our team tells you the charge before you confirm the order.

## How to compare two sellers

A low price can leave something out. Ask every seller these questions:

- Are the remotes, control box and hose included?
- Is there a written warranty, and for how long?
- What happens if the product arrives damaged?
- Can you hear a real recording of this exhaust?
- Will someone check the pipe size before I pay?

We give a 1 year warranty on every valvetronic exhaust, and we exchange a product that is defective or wrong. Real recordings are on our [home page](/) and on several product pages.

## Paying for your order

Retail customers can use partial COD. You pay part of the amount in advance to confirm the order, and the rest on delivery. For quantity orders, see our [wholesale page](/wholesale).`,
    faqs: [
      ["Is fitting included in the price?", "No. Our price is for the product. Your exhaust workshop charges separately for fitting."],
      ["Why do some products show no price?", "Some prices depend on stock and quantity. Contact our team on WhatsApp for the current price."],
      ["Can I pay cash on delivery?", "Yes, partial COD is available for retail customers. You pay part of the amount in advance and the rest on delivery."],
    ],
  },
  {
    slug: "are-modified-exhausts-legal-in-india", category: "valvetronic-exhaust-systems", published: "2026-12-28", updated: "2026-12-28",
    title: "Are Modified Car Exhausts Legal in India?", seoTitle: "Are Modified Car Exhausts Legal in India?",
    description: "What Indian rules say about silencers, noise and vehicle changes, why a loud exhaust can lead to a challan, and what to check before you decide.",
    answer: "Indian law does not allow a car to be driven without a working silencer, and the car must stay within the noise limits that apply to it. A louder aftermarket exhaust can lead to a challan. A valve does not make an exhaust legal by itself, because the car must meet the rules whenever it is on the road.",
    body: `## What the rules cover

- **Silencer:** Rule 120 of the Central Motor Vehicles Rules, 1989 says that a motor vehicle must have a silencer that reduces the noise of the exhaust as far as practicable. The same rule sets noise limits for each type of vehicle.
- **Changes to a vehicle:** Section 52 of the Motor Vehicles Act, 1988 covers alterations to a vehicle.
- **Fines:** traffic police in several cities have fined drivers for modified silencers. Local drives and amounts differ.

The limits have been amended more than once, so check the present text or ask your RTO. The official sources are linked below.

## Does a remote-controlled valve help?

A closed valve makes the car quieter, which is more considerate in cities, near hospitals and at night. It does not give the car any approval. The police can still look at the exhaust, and the rules apply with the valve open too.

## Before you decide

- Ask your RTO whether the change is allowed for your car before you fit anything.
- Use a louder setting only where it is allowed, such as a track day or a private event.
- Never remove the catalytic converter. It cleans the exhaust gas, and the car also needs to pass its PUC test.
- Keep your original exhaust, so you can fit it back.
- Tell your insurer about the change. An undeclared modification can cause trouble with a claim.

## Exhaust tips are different

An [exhaust tip](/category/dual-tip-exhausts) is fitted at the end of the pipe, and the silencer stays as it is. It is the lower-risk choice if you only want a better look.

This page is general information and not legal advice.`,
    faqs: [
      ["Can I get a challan for a loud exhaust?", "Yes. Police in several Indian cities have fined drivers for modified silencers. The car must have a working silencer and stay within the noise limit."],
      ["Is a valvetronic exhaust approved by the RTO?", "We do not claim any RTO approval. Check with your RTO before fitting any exhaust modification."],
      ["Will it affect my insurance?", "It can. Tell your insurer about any modification and ask for the answer in writing."],
    ],
    sources: [{ name: "Central Motor Vehicles Rules, 1989: Rule 120, Silencers", url: "https://indiankanoon.org/doc/155614329/" }, { name: "Motor Vehicles Act, 1988, on India Code", url: "https://www.indiacode.nic.in/handle/123456789/12879" }],
  },
  {
    slug: "splitter-diffuser-spoiler-side-skirts-difference", category: "exterior-styling", published: "2026-12-28", updated: "2026-12-28",
    title: "Splitter, Diffuser, Spoiler or Side Skirts: What Is the Difference?", seoTitle: "Splitter vs Diffuser vs Spoiler vs Side Skirts",
    description: "Where each part goes, what it does for your car, and the best order to buy them. A simple guide to exterior styling parts.",
    answer: "A splitter goes under the front bumper, side skirts go along the bottom of the doors, a diffuser goes under the rear bumper, and a spoiler goes on the boot or roof. On a road car, all four are mainly styling parts.",
    body: `## Where each part goes

- **Front splitter:** a flat lip under the front bumper. It makes the car look lower and wider. See our [splitters](/category/splitters).
- **Side skirts:** long pieces below the doors, between the wheels. They connect the front to the rear. See our [side skirts](/category/side-skirts).
- **Rear diffuser:** a panel with fins under the rear bumper. See our [rear diffusers](/category/rear-diffusers).
- **Spoiler:** a blade on the boot or at the end of the roof. See our [spoilers](/category/spoilers).
- **Body kit:** a set that changes several of these areas together. See our [body kits](/category/full-car-body-kits).

## Do they make the car faster?

On race cars, these parts manage the air at high speed. On a road car at normal speeds, choose them for the look. We do not claim any performance gain.

## Which one should you buy first?

- **Hatchback:** start with a roof spoiler. The rear is what people notice most.
- **Sedan:** start with a slim lip or ducktail spoiler, then add side skirts.
- **Any car on rough roads:** start at the rear. A diffuser and a spoiler are less exposed to speed breakers than a front splitter.
- **A tight budget:** choose one area and finish it well.

If you want the front and sides together, a [five-piece splitter set](/products/gloss-black-splitter-set-of-5) keeps the colour and edge the same.

## Universal or made for your car?

A part made for your car follows its shape and usually needs less work. A universal part fits more cars, but it may need trimming, brackets and more careful positioning. Our guide on [checking the fit](/guides/how-to-check-car-parts-fit) explains what to measure.

## Looking after ABS parts

Most of these parts are made of ABS, a tough plastic. Wash them by hand, use a soft cloth and check the screws from time to time. If a front splitter hits a speed breaker, look for cracks and loose screws before you drive again.`,
    faqs: [
      ["Will a front splitter touch speed breakers?", "It can. A splitter sits lower than the bumper, so check the ground clearance with your fitter and take high speed breakers slowly."],
      ["Do I need to drill holes?", "It depends on the part. Many universal parts use screws. Some, such as slim lip spoilers, use strong double-sided tape. Ask our team before you order."],
      ["Can I mix universal and car-specific parts?", "Yes. Keep the same finish, for example gloss black, so the parts look like one set."],
    ],
  },
  {
    slug: "carbon-fibre-vs-carbon-look", category: "steering-wheels", published: "2026-12-28", updated: "2026-12-28",
    title: "Real Carbon Fibre or Carbon-Look: How to Tell and Which to Buy", seoTitle: "Real Carbon Fibre vs Carbon-Look Car Parts",
    description: "How to tell real carbon fibre from a carbon-look finish, what forged carbon means, and when each one makes sense for your car.",
    answer: "Real carbon fibre is woven cloth set in resin, so the pattern is the material itself. Carbon-look parts are usually ABS plastic with a printed or dipped pattern on the surface. Real carbon costs more. Carbon-look gives a similar style for less.",
    body: `## The three finishes you will see

- **Carbon fibre:** a real weave under a clear layer. The squares seem to change shade when you move.
- **Forged carbon:** small carbon pieces pressed together. It has a marbled pattern, so no two parts look the same.
- **Carbon-look:** a pattern applied to another material, often by hydro-dipping. It is a style and not a material.

## How to tell them apart

- Move your head. Real weave catches the light at different angles. A printed pattern stays flatter.
- Look at the edges and the back. Real carbon often shows the weave or resin there. A dipped part shows plain plastic.
- Look for repeats. A printed marble pattern can repeat, while real forged carbon does not.
- Ask the seller in writing. We name the finish on every product page, for example "Carbon-look finish, not real carbon fibre".

## When real carbon is worth it

Choose it for parts you touch or look at closely, such as a [steering wheel](/category/steering-wheels), an [exhaust tip](/products/akrapovic-single-exhaust-tip-carbon-fibre) or a [bonnet](/category/bonnets).

## When carbon-look is the better buy

Choose it for parts that can meet stones and kerbs, such as a [front splitter set](/products/carbon-finish-splitter-set-of-5). ABS bends a little before it breaks, and a replacement costs less.

## Care

- Wash by hand with mild soap and a soft cloth.
- Avoid rough polish. It can scratch the clear layer or wear away a dipped pattern.
- Park in the shade when you can. Strong sun is hard on the clear layer.
- Use a car wax on gloss parts for extra protection.`,
    faqs: [
      ["Is forged carbon real carbon?", "Forged carbon is made from pressed carbon pieces. Some parts only copy the pattern, so check the product page. We say when a part has a forged carbon look."],
      ["Does carbon-look peel off?", "A good dipped finish has a clear layer on top. Harsh chemicals, rough polish and stone hits can damage it."],
      ["Which looks better, gloss or matte?", "It is your taste. Gloss shows the weave clearly. Matte is quieter and hides small marks better."],
    ],
  },
  {
    slug: "how-to-check-car-parts-fit", category: "exterior-styling", published: "2026-12-28", updated: "2026-12-28",
    title: "How to Check That a Part Fits Your Car Before You Buy", seoTitle: "How to Check If a Car Part Fits Before You Buy",
    description: "Universal or car-specific? What to measure, which photos to send, and the questions to ask before you order car accessories online in India.",
    answer: "Match four things: the brand, model, variant and year of your car. Then measure the place where the part goes and compare it with the product. If anything is unclear, send the seller a photo and wait for a clear yes before you pay.",
    body: `## Universal does not mean every car

A universal part is made to suit many cars. It may still need trimming, a bracket or an adapter. A car-specific part is made for one model, and often for certain years only.

## The details that change the fit

- **Year:** a new generation can have a different bumper, lamp and tailgate. A part for the 2018 to 2023 Swift may not suit the newer one.
- **Variant:** GT, RS and N Line cars can have different bumpers.
- **Buttons and airbag:** these matter for steering wheels.
- **Exhaust side:** left, right, centre or both sides.

## What to measure

- **Exhaust tip:** the outside width of your tailpipe, and the opening in the bumper.
- **Valvetronic exhaust:** the pipe diameter and the free space under the car.
- **Side skirts:** the length between the front and rear wheel arches.
- **Rear diffuser:** the width of the lower edge of the bumper.
- **Boot spoiler:** the width of the boot lid at its rear edge.
- **Air filter:** the outside width of your intake pipe.

## Photos that help

- The full front, rear or side of the car, taken straight on
- A close photo of the exact place where the part goes
- Your present part, such as the steering wheel or gear lever

Send them to our team on WhatsApp with your car's brand, model, variant and year. We confirm the fit before you order.

## When the parcel arrives

Open it before you go to the workshop. Take a video while you open it, check every piece, and hold the part against the car before any drilling or painting. If something is wrong, contact us as soon as you can. We exchange a product that is defective or wrong, as explained in our [Return and Refund Policy](/return-and-refund-policy).`,
    faqs: [
      ["Can I return a part that does not fit?", "We do not accept returns, except where the law requires it, so please confirm the fit with our team first. We exchange a product if it is defective or you received the wrong one."],
      ["Where can I find parts for my car?", "Use Find Your Fit on our home page, or open the Shop by Car page. Both show parts made for your car."],
      ["Do you fit the parts?", "Installation depends on the product. Ask our team for guidance, and use an experienced workshop for exhausts, steering wheels and lamps."],
    ],
  },
  {
    slug: "how-to-choose-an-exhaust-tip", category: "dual-tip-exhausts", published: "2026-12-28", updated: "2026-12-28",
    title: "How to Choose an Exhaust Tip: Size, Shape and Finish", seoTitle: "How to Choose an Exhaust Tip for Your Car",
    description: "Single or dual, round or oval, carbon or burnt blue. How to measure your tailpipe and pick an exhaust tip that suits your car.",
    answer: "Measure the outside width of your tailpipe first, because the inlet of the tip must slide over it. Then choose the number of outlets to suit your bumper, and a finish that matches the trim of your car. A tip changes the look and hardly changes the sound.",
    body: `## Step 1: measure

Let the exhaust cool down. Measure the outside width of the tailpipe, and how far it sits inside the bumper. Then measure the opening in the bumper. Leave some space on all sides, because the metal gets hot and moves a little.

## Step 2: single, dual or a pair

- **Single tip:** suits a car with one pipe and a small opening. See our [single tips](/category/single-tip-exhausts).
- **Dual tip:** one Y-pipe with two outlets. It fills a wider opening. See our [dual tips](/category/dual-tip-exhausts).
- **Left and right pair:** for cars with an exit on both sides.

## Step 3: shape

- **Round:** the classic choice, and easy to line up.
- **Squared oval or wide oval:** looks more modern and fills more space.

## Step 4: finish

- **Burnt blue, gold or rainbow:** the heat-treated look of tuned cars. It draws the eye.
- **Black chrome:** dark and shiny, for cars with black trim.
- **Carbon fibre:** a woven sleeve that goes with carbon mirrors or a carbon diffuser.
- **Forged carbon:** a marbled sleeve, also available in colours.

## Clamp, bolt or screw?

All three hold the tip on your present pipe, so your muffler stays in place. Check that it is tight after the first few drives, because metal expands with heat.

## Want to change the sound too?

A tip will not do that. Look at a [valvetronic exhaust](/category/valvetronic-exhaust-systems), and read [how it works](/guides/what-is-a-valvetronic-exhaust).`,
    faqs: [
      ["Does an exhaust tip make the car louder?", "Hardly. A tip sits after the muffler, so it changes the look and not the way the sound is reduced."],
      ["Will a burnt blue finish fade?", "Any coloured finish can fade with heat and rough cleaning. Use mild soap and a soft cloth, and avoid metal polish."],
      ["Can I fit a tip at home?", "Often, yes. Most tips use a clamp, bolt or screws. Work only on a cold exhaust, and ask a workshop if the pipe is hard to reach."],
    ],
  },
];
export const guideBySlug = (slug: string) => GUIDES.find((g) => g.slug === slug);
