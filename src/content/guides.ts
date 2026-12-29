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
      ["Where can I find parts for my car?", "Choose your car in Build Your Car. It shows the parts that are listed for it. The Shop by Car page lists them too."],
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
  {
    slug: "car-modification-laws-in-india", category: "exterior-styling", published: "2026-12-29", updated: "2026-12-29",
    title: "Car Modification Laws in India: What Is Allowed?", seoTitle: "Car Modification Laws in India: What Is Allowed?",
    description: "What Indian law says about exhausts, lights, body kits, bonnets and steering wheels, with links to each rule and a checklist to use before you buy.",
    answer: "You can change how a car looks, but you may not alter it so that it no longer matches the maker's details on the registration certificate. The car must also keep meeting the noise, emission and lighting rules. Small styling parts carry the lowest risk. Exhausts, lamps, body changes and steering wheels need a check with your RTO first.",
    body: `## The main rule: Section 52

Section 52 of the Motor Vehicles Act, 1988 says that an owner may not alter a vehicle so that the particulars in the registration certificate differ from those originally specified by the manufacturer. In 2019, the Supreme Court read this rule strictly in a case about changes to the structure of vehicles.

So the first question for any part is simple: does it change something written on the registration certificate, or something the maker specified for it?

## Part by part

- **Exhausts:** Rule 120 of the Central Motor Vehicles Rules requires a silencer and sets noise standards. A valve or a remote does not give an exhaust any approval. Read [our guide to modified exhausts](/guides/are-modified-exhausts-legal-in-india).
- **Headlamps, tail lamps and fog lamps:** Rule 108 does not allow a red light to the front. Light to the rear must be red, with exceptions such as indicators, reversing lamps and number plate lamps. Brightness and beam height matter too.
- **Air intakes:** Rule 115 sets emission standards. Your car must still pass its PUC test.
- **Body kits and bonnets:** these are the larger changes. Ask your RTO before you buy, because a change in the car's details can need approval.
- **Steering wheels:** the airbag, horn and warning light must work after fitting.
- **Splitters, mirror caps, tips and lip spoilers:** these are styling parts. Fix them firmly, avoid sharp edges, and keep lamps, mirrors, sensors and number plates clear.

## What the fines are

- **Section 182A(4):** an owner who alters a vehicle in a way that is not permitted can face up to six months in prison, or a fine of ₹5,000 for each alteration, or both.
- **Section 190(2):** driving a vehicle that breaks the standards for road safety, noise or air pollution can lead to up to three months in prison, or a fine of up to ₹10,000, or both, for a first offence. The licence can also be suspended for three months.

## Checklist before you buy

- Read your registration certificate and note what it lists.
- Ask your RTO about the exact change, and keep the answer in writing.
- Ask the seller which approval documents exist. Do not accept "road legal" as an answer without a document.
- Tell your insurer before fitting.
- Keep the original parts.

## What we tell you on every product

Every product page has a Fitment & Compliance section. If we do not hold an approval document, it says "Road-Use Approval Not Verified". We do not hold one for our exhausts at present.

This page is general information and not legal advice. Rules change, and your RTO has the final word.`,
    faqs: [
      ["Do I need RTO approval for a body kit?", "Ask your RTO before you buy. A change that makes the car differ from the details on its registration certificate is not allowed under Section 52, and other changes can still need approval."],
      ["Is a splitter or spoiler legal in India?", "We have not found a rule that names small styling parts. They must be fixed firmly, have no dangerous edges, and leave lamps, sensors and number plates clear. Your RTO can confirm for your car."],
      ["Can I change the colour of my car's lights?", "Not freely. A red light may not show to the front, and light to the rear must be red apart from the listed exceptions. Flashing and multi-coloured lights are restricted."],
      ["Will my insurance still cover the car?", "Tell your insurer about every modification and ask for the answer in writing. An undeclared change can cause trouble with a claim."],
    ],
    sources: [{ name: "Motor Vehicles Act, Section 52: Alteration in motor vehicle", url: "https://indiankanoon.org/doc/1830423/" }, { name: "Motor Vehicles Act, Section 182A(4): Fine for alterations", url: "https://indiankanoon.org/doc/96414514/" }, { name: "Motor Vehicles Act, Section 190: Unsafe vehicles, noise and air pollution", url: "https://indiankanoon.org/doc/32624072/" }, { name: "Central Motor Vehicles Rules, Rule 108: Lights", url: "https://indiankanoon.org/doc/112688882/" }, { name: "Central Motor Vehicles Rules, Rule 115: Emissions", url: "https://indiankanoon.org/doc/10585089/" }, { name: "Central Motor Vehicles Rules, Rule 120: Silencers", url: "https://indiankanoon.org/doc/155614329/" }, { name: "Supreme Court of India, judgment of 9 January 2019", url: "https://api.sci.gov.in/supremecourt/2013/6343/6343_2013_Judgement_09-Jan-2019.pdf" }],
  },
  {
    slug: "how-to-choose-a-car-exhaust", category: "exhaust-and-performance", published: "2026-12-29", updated: "2026-12-29",
    title: "Car Exhaust Buying Guide: How to Choose", seoTitle: "Car Exhaust Buying Guide for India",
    description: "Choose a car exhaust in six steps: your goal, the rules, pipe size, layout, finish and fitting. Includes a list of questions to ask any seller.",
    answer: "Start with what you want to change. For looks only, choose an exhaust tip. For control over the sound, choose a valvetronic exhaust. Then check the rules for your car, measure the pipe, and speak to an exhaust workshop before you order.",
    body: `## Step 1: decide what you want

- **A better look:** an [exhaust tip](/guides/how-to-choose-an-exhaust-tip) goes over the present pipe, and the silencer stays.
- **Sound you can control:** a [valvetronic exhaust](/guides/what-is-a-valvetronic-exhaust) has a valve that you open and close with a remote.
- **A valve on your present system:** a valve kit adds the valve to the exhaust you already have.

Not sure which one? [Compare all three](/guides/valvetronic-exhaust-vs-valve-kit-vs-tip).

## Step 2: check the rules first

A louder exhaust can lead to a fine, and a closed valve does not make an exhaust road legal. Read [the rules on modified exhausts](/guides/are-modified-exhausts-legal-in-india) and ask your RTO.

## Step 3: measure

- The outside width of the pipe where the new part will join
- The space above the rear bumper and beside the spare wheel
- The opening in the bumper

Take photos from below and from behind. Our team uses them to check the fit.

## Step 4: choose the layout

- **Single exit:** for a car with one pipe.
- **Dual exit on one side:** fills a wider opening.
- **T shape:** pipes to both sides. It needs space under the car and a bumper with two openings.

## Step 5: choose the finish

Burnt blue and gold stand out. Black chrome goes with black trim. Carbon fibre goes with carbon mirrors or a carbon diffuser.

## Step 6: plan the fitting

An exhaust needs a professional who can cut, weld and clamp. Ask for the price before work starts, because our price does not include fitting. Keep your original exhaust.

## Ask every seller

- What exactly is in the box?
- Does it fit my model, variant and fuel type?
- Is there a written warranty?
- Do you have a noise or emission test report?
- What happens if the product arrives damaged?

Our answer to the fourth question is no. We do not hold a test report for our exhausts, and every product page says so.`,
    faqs: [
      ["Which exhaust is best for daily driving?", "One that keeps the car quiet in normal use and within the rules. If you only want a new look, an exhaust tip changes the least."],
      ["Will a new exhaust add power?", "We do not promise any gain in power. We have no test results for it, so choose our exhausts for their sound and look."],
      ["Can I fit an exhaust myself?", "We advise against it. An exhaust needs lifting equipment and often welding. Use an exhaust workshop."],
    ],
  },
  {
    slug: "valvetronic-exhaust-vs-valve-kit-vs-tip", category: "exhaust-and-performance", published: "2026-12-29", updated: "2026-12-29",
    title: "Valvetronic Exhaust vs Valve Kit vs Exhaust Tip", seoTitle: "Valvetronic Exhaust vs Valve Kit vs Exhaust Tip",
    description: "Three ways to change your car's exhaust, compared: what each one changes, how much work it needs, and which one suits you.",
    answer: "A valvetronic exhaust replaces the muffler and gives you two sound levels. A valve kit adds a valve to the exhaust you have. An exhaust tip only changes the look. The tip needs the least work, and the full valvetronic exhaust changes the most.",
    body: `## Exhaust tip

- **Changes:** the look of the rear. The sound hardly changes.
- **Work:** low. It clamps, bolts or screws to the present pipe.
- **Silencer:** stays in place.
- **Good for:** a new look with the smallest change to the car.

See [dual tips](/category/dual-tip-exhausts) and [single tips](/category/single-tip-exhausts).

## Valve kit

- **Changes:** adds a remote-controlled valve to the pipe.
- **Work:** high. A workshop cuts the pipe and fits the valve, the control box and the wiring or hose.
- **Silencer:** depends on where the valve goes. Ask the workshop to keep the silencer in place.
- **Good for:** a car with an exhaust you want to keep.

See [valve kits](/category/valvetronic-exhaust-valve-kits).

## Valvetronic exhaust

- **Changes:** the muffler, the tips and the sound. Two sound levels, chosen with a remote.
- **Work:** high. The old muffler comes out and the new one is fitted.
- **Silencer:** the new muffler has a silenced path and a more direct path.
- **Good for:** a complete change of look and sound. We give a 1 year warranty.

See [valvetronic exhausts](/category/valvetronic-exhaust-systems).

## The part that is the same for all

None of them has a road-use approval from us. A valve kit and a valvetronic exhaust change the noise of the car, so check with your RTO first. Read [the rules](/guides/are-modified-exhausts-legal-in-india).`,
    faqs: [
      ["Which one is the cheapest?", "A tip is normally the smallest purchase and needs the least fitting work. See each product page for its price, or ask our team."],
      ["Can I start with a tip and add a valvetronic exhaust later?", "Yes, but most valvetronic exhausts come with their own tips, so you would not need the first one any more."],
      ["Is a valve kit quieter than a valvetronic exhaust?", "It depends on your present exhaust. A valve kit works with the muffler you already have, so ask our team about your car."],
    ],
  },
  {
    slug: "how-to-plan-a-car-build", category: "exterior-styling", published: "2026-12-29", updated: "2026-12-29",
    title: "How to Plan Your First Car Build", seoTitle: "How to Plan Your First Car Modification",
    description: "Plan a car build without wasting money: the right order, the costs people forget, and how to get one quotation for all the parts you want.",
    answer: "Choose one theme, start with small parts that bolt or stick on, and leave painting and large body parts for last. Set aside money for fitting, paint and shipping as well as the parts. Ask for one quotation for the full list before you buy the first part.",
    body: `## Pick one theme

A car looks finished when the parts belong together. Choose one finish, such as gloss black, carbon or a colour accent, and keep to it. Choose the area people should notice first: the front, the rear, the cabin or the sound.

## A good order

- **First:** mirror caps, badges, a lip spoiler, an exhaust tip or a gear knob. Small parts show you whether you like the direction.
- **Next:** a splitter, side skirts and a diffuser. Buy them together, so the height and finish match.
- **Then:** the cabin. A steering wheel needs a professional who is trained to work with airbags.
- **Last:** bumpers, body kits and bonnets. They need painting, and an experienced body shop.

## Costs people forget

- Fitting and labour
- Paint and colour matching
- Clips, brackets and adhesive
- Shipping for large boxes
- Refitting the original parts if you sell the car

## Get one quotation

Press the heart on each product you like. Your [wishlist](/wishlist) adds up the prices we show, and sends the full list to our team in one WhatsApp message. We check the fit for your car and reply with a quotation.

## Look at your own car first

See the parts made for your model on our [Shop by Car](/cars) pages. If your car is not there, universal parts may suit it. Learn [how to check the fit](/guides/how-to-check-car-parts-fit), and read [the modification rules](/guides/car-modification-laws-in-india) before you order.`,
    faqs: [
      ["What should I modify first?", "Start with a small part that can be removed, such as mirror caps, a badge set or an exhaust tip."],
      ["How much does it cost to modify a car in India?", "It depends on the parts, the paint and the workshop. Save the parts you like to your wishlist and ask our team for one quotation, then ask your workshop for the fitting cost."],
      ["Should I buy all the parts together?", "Parts that sit next to each other, such as a splitter and side skirts, are best chosen together. The rest can wait."],
    ],
  },
];
export const guideBySlug = (slug: string) => GUIDES.find((g) => g.slug === slug);
