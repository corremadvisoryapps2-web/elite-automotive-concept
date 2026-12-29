import type { Question } from "./guides";

/** Extra help shown below the products of a category, and the text Google shows. Categories without an entry work without it. */
export const CATEGORY_HELP: Record<string, { title: string; description: string; body: string; faqs: Question[]; guides?: string[] }> = {
  "exhaust-and-performance": {
    title: "Car Exhausts and Performance Parts in India", description: "Valvetronic exhausts, exhaust tips, valve kits and air filters. 1 year warranty on valvetronic exhausts. Ships across India, with partial COD.",
    body: "## Choose by what you want to change\n\n- **The sound, from a remote:** a [valvetronic exhaust](/category/valvetronic-exhaust-systems).\n- **The sound, with your present muffler:** a [remote-controlled valve kit](/category/remote-controlled-exhaust-valve-kits).\n- **Only the look:** a [single tip](/category/single-tip-exhausts) or [dual tip](/category/dual-tip-exhausts).\n- **The intake:** an [air filter or intake kit](/category/air-filters).",
    faqs: [["Which exhaust lets me change the sound?", "A valvetronic exhaust. The remote opens the valve for a fuller note or closes it for a quieter one. A closed valve does not make an exhaust road legal, so check the rules for your car."], ["Do you give a warranty?", "Yes, 1 year on every valvetronic exhaust."]], guides: ["what-is-a-valvetronic-exhaust", "valvetronic-exhaust-price-in-india", "are-modified-exhausts-legal-in-india"],
  },
  "valvetronic-exhaust-systems": {
    title: "Valvetronic Exhaust for Cars in India", description: "Remote-controlled valvetronic exhausts in single tip, dual tip and T shape. 2 remotes in the box, 1 year warranty, ships across India with partial COD.",
    body: "## How to choose\n\n- **Single tip:** one outlet, for cars with one opening in the bumper.\n- **Dual tip:** two outlets side by side, for a fuller rear. Choose chrome, black chrome or burnt blue.\n- **T shape:** outlets on both sides of the car, for a quad-tip setup.\n\nEvery system comes with a control box, two key-fob remotes, a vacuum hose and a power cable. An exhaust professional should do the fitting. Share your car and pipe diameter with our team before you order.",
    faqs: [["Will a valvetronic exhaust fit my car?", "Our mufflers are universal. The fit depends on your pipe diameter, the space under the car and the openings in the bumper. Our team checks these with you before you order."], ["Is it for petrol or diesel cars?", "The supplier recommends most of them for petrol and CNG cars. Ask our team about diesel cars."], ["What is the warranty?", "1 year on every valvetronic exhaust."], ["Can I hear it before I buy?", "Yes. Real recordings are on our home page and on several product pages."]], guides: ["what-is-a-valvetronic-exhaust", "valvetronic-exhaust-price-in-india", "are-modified-exhausts-legal-in-india"],
  },
  "remote-controlled-exhaust-valve-kits": {
    title: "Remote Control Exhaust Valve Kit in India", description: "Add a remote-controlled valve to your present exhaust. Kit with valve, control box, 2 remotes, vacuum hose and power cable. Ships across India.",
    body: "## Kit or complete exhaust?\n\nA valve kit is for a car that keeps its present muffler. A workshop fits the valve into the pipe. If you also want a new muffler and tips, a complete [valvetronic exhaust](/category/valvetronic-exhaust-systems) has the valve built in.",
    faqs: [["Does the kit need welding?", "The valve must be welded or clamped into the exhaust pipe by a professional."], ["What size do I need?", "The size depends on your pipe diameter. Share it with our team before you order."]], guides: ["what-is-a-valvetronic-exhaust", "are-modified-exhausts-legal-in-india"],
  },
  "dual-tip-exhausts": {
    title: "Dual Exhaust Tips for Cars in India", description: "Dual exhaust tips in carbon fibre, forged carbon, burnt blue, rainbow and black chrome. Universal fit. Ships across India, with partial COD.",
    body: "## Pick the finish\n\n- **Carbon fibre and forged carbon:** a dark sleeve that goes with carbon trim.\n- **Burnt blue, gold and rainbow:** the heat-treated look of tuned cars.\n- **Black chrome:** a dark mirror finish for cars with black trim.\n\nMeasure the outside width of your tailpipe first. For cars with an exit on both sides, choose a left and right pair.",
    faqs: [["Does a dual tip change the sound?", "Hardly. It changes the look, and your muffler stays in place."], ["How is it fitted?", "It slides over the tailpipe and is held by a clamp, bolt or screws, depending on the product."]], guides: ["how-to-choose-an-exhaust-tip"],
  },
  "single-tip-exhausts": {
    title: "Single Exhaust Tips and Mufflers in India", description: "Single exhaust tips in carbon fibre, coloured forged carbon and burnt blue, plus a free flow muffler with DB killer. Ships across India.",
    body: "## Tip or muffler?\n\nA tip is the visible end piece and changes the look. A [free flow muffler](/products/hks-free-flow-muffler-db-killer) replaces the silencer and changes the sound. Check which one you need, and measure your pipe before you order.",
    faqs: [["What is a DB killer?", "It is an insert that sits in the outlet and reduces the sound level. On our free flow muffler it can be removed, which makes the car louder. Keep it in place on public roads. It is not proof that the car meets the noise limit."], ["How do I find the right tip size?", "Measure the outside width of your tailpipe on a cold exhaust and share it with our team."]], guides: ["how-to-choose-an-exhaust-tip", "are-modified-exhausts-legal-in-india"],
  },
  "air-filters": {
    title: "Car Air Filters and Intake Kits in India", description: "Cone air filters, mushroom filters, carbon fibre intakes and complete intake kits for cars. Universal fit. Ships across India, with partial COD.",
    body: "## What do you need?\n\n- **Only the filter:** a cone or mushroom filter with a clamp-on neck.\n- **Filter and pipe:** an intake kit with coupler, hose and clamps.\n- **A closed look:** a filter in a housing, which keeps it away from some of the engine heat.\n\nMeasure your intake pipe and take a photo of the engine bay. Keep any open filter away from water and hot parts.",
    faqs: [["Will an air filter change the sound?", "An open cone filter usually makes the intake sound easier to hear when you accelerate."], ["Are the filters washable?", "The packaging of the K&N cone filter says it is washable and reusable. Check the pack of your filter before you clean it."]], guides: ["how-to-check-car-parts-fit"],
  },
  "exterior-styling": {
    title: "Car Exterior Styling Parts in India", description: "Body kits, bumpers, splitters, spoilers, side skirts, diffusers, lamps and trims for cars in India. Ships across India, with partial COD.",
    body: "## Start with one area\n\n- **Front:** [splitters](/category/splitters), [headlights](/category/headlights-and-tail-lights) and [bonnets](/category/bonnets)\n- **Sides:** [side skirts](/category/side-skirts) and mirror caps\n- **Rear:** [spoilers](/category/spoilers) and [diffusers](/category/rear-diffusers)\n- **The whole car:** [body kits](/category/full-car-body-kits)\n\nYou can also [shop by car](/cars) to see only the parts made for yours.",
    faqs: [["Are the parts painted?", "Many parts come in gloss black or a carbon-look finish. Full body kits are often unpainted. The product page tells you the colour."], ["Do you have parts for my car?", "Choose your car in Build Your Car. If your car is not listed, ask our team."]], guides: ["splitter-diffuser-spoiler-side-skirts-difference", "how-to-check-car-parts-fit", "carbon-fibre-vs-carbon-look"],
  },
  "full-car-body-kits": {
    title: "Car Body Kits in India: Polo, Civic and Urus", description: "Full body kits for the Volkswagen Polo, Honda Civic and Lamborghini Urus, in GTI, WRC and Mugen styles. Ships across India.",
    body: "## Plan the whole job\n\nA body kit is a project. Besides the parts, you need test fitting, painting and final fitting at a body shop. Ask the workshop for the full cost and time first, and ask our team for the exact list of parts in the kit.",
    faqs: [["Do body kits come painted?", "The Polo and Civic kits are unpainted, so your body shop can match them to your car."], ["Can I buy a single part of a kit?", "Ask our team. Splitters, diffusers and side skirts are also sold separately for some cars."]], guides: ["splitter-diffuser-spoiler-side-skirts-difference", "how-to-check-car-parts-fit"],
  },
  "car-bumpers": {
    title: "Rear Bumper Skirts and Canards for Cars in India", description: "Universal gloss black rear bumper side skirts and canards in ABS. Pre-drilled pairs that sharpen the rear corners. Ships across India.",
    body: "## Skirts or canards?\n\nBumper skirts are wider and change the lower corners of the bumper. Canards are slim fins for a lighter touch. Both are sold as a left and right pair and can be used with a [rear diffuser](/category/rear-diffusers).",
    faqs: [["Are these complete bumpers?", "No. These two products are add-on parts for your present bumper."], ["Do I need to paint them?", "No. They come in gloss black."]], guides: ["splitter-diffuser-spoiler-side-skirts-difference"],
  },
  splitters: {
    title: "Front Splitters for Cars in India", description: "Universal, Polo and Virtus front splitters, and 5-piece splitter sets in gloss black, red edge and carbon-look ABS. Ships across India.",
    body: "## Set or single splitter?\n\nA five-piece set has three front sections and two side skirt extensions, so the front and sides match. A single splitter changes only the front. If you drive a [Volkswagen Polo](/cars/volkswagen-polo) or [Virtus](/cars/volkswagen-virtus), choose the one shaped for your bumper.",
    faqs: [["Will a splitter touch speed breakers?", "It can, because it sits lower than the bumper. Check the clearance with your fitter."], ["What are the splitters made of?", "Most of them are ABS, a tough plastic. The product page gives the material."]], guides: ["splitter-diffuser-spoiler-side-skirts-difference"],
  },
  spoilers: {
    title: "Car Spoilers in India: Sedan, Hatchback, Swift, Polo, Virtus", description: "Roof spoilers, ducktails, lip spoilers and GT wings for the Swift, Polo, Virtus, Slavia, Baleno and other cars. Ships across India.",
    body: "## Choose by body type\n\n- **Hatchback:** a roof spoiler above the rear glass.\n- **Sedan, clean look:** a lip or ducktail on the boot edge.\n- **Sedan, bold look:** a raised GT wing or the Mammoth big wing.\n\nCar-specific spoilers follow the shape of your boot or tailgate. Universal ones need careful measuring.",
    faqs: [["Do I need to drill the boot?", "Slim lip spoilers can use double-sided tape. Raised wings need screws. Ask our team about the product you like."], ["What colour do they come in?", "Most are gloss black. You can also have them painted by a body shop."]], guides: ["splitter-diffuser-spoiler-side-skirts-difference", "how-to-check-car-parts-fit"],
  },
  "side-skirts": {
    title: "Car Side Skirts in India", description: "Gloss black side skirts for the Virtus and universal side skirts in 75 cm, 120 cm and 240 cm sizes. ABS. Ships across India.",
    body: "## Find the right length\n\nMeasure between the front and rear wheel arches. Then compare it with the length on the product page. A small difference can be trimmed by a fitter, but a skirt that is too short leaves a visible gap.",
    faqs: [["Are side skirts sold as a pair?", "The Virtus skirts are a left and right pair. Check the product page or ask our team about the universal ones."], ["Do they fit an SUV?", "Some universal skirts can. Send us your car model and the length you measured."]], guides: ["splitter-diffuser-spoiler-side-skirts-difference", "how-to-check-car-parts-fit"],
  },
  "rear-diffusers": {
    title: "Rear Diffusers for Cars in India: Polo, Virtus, Universal", description: "Rear diffusers with 3 to 7 fins for the Volkswagen Polo and Virtus, and universal sizes, in gloss black. Ships across India, with partial COD.",
    body: "## How many fins?\n\nFewer fins look bold and clean. More fins add detail. The number does not change how well the part fits. What matters is the width of your bumper and the position of the exhaust, which must stay clear of the diffuser.",
    faqs: [["Does the diffuser replace the bumper?", "No. It is fitted to the lower part of your present bumper."], ["Is there a diffuser with a light?", "Yes. The 6 fin diffuser for the Polo has a red centre light with 72 LEDs."]], guides: ["splitter-diffuser-spoiler-side-skirts-difference"],
  },
  "headlights-and-tail-lights": {
    title: "Custom Headlights and Tail Lights for Swift, Polo and Civic", description: "LED style headlights and tail lamps for the Suzuki Swift, Volkswagen Polo and Honda Civic. Smoked and black housing designs. Ships across India.",
    body: "## Before you order lamps\n\nLamps are made for one car and certain years, so the model year matters most. After fitting, have the beam height checked, and test the brake, tail, reverse and indicator lights before you drive.",
    faqs: [["Are these lamps universal?", "No. Each set is made for the car named on the product page."], ["Do they need coding or wiring?", "It depends on the lamp and your car's variant. Ask our team before you order."]], guides: ["how-to-check-car-parts-fit"],
  },
  bonnets: {
    title: "Carbon Fibre Bonnets for Swift and Polo in India", description: "Vented carbon fibre bonnets for the 2018 to 2023 Suzuki Swift and the Volkswagen Polo, with centre scoop and side vents. Ships across India.",
    body: "## Fitting a carbon fibre bonnet\n\nA body shop should set the hinges, the lock and the gaps. Check that the bonnet closes safely before the first drive. You can leave the weave visible or paint part of it.",
    faqs: [["Is it real carbon fibre?", "Yes. Both bonnets are listed as carbon fibre with a visible weave."], ["Can water enter through the vents?", "Vents are open areas, so ask your fitter what is below them and how to protect it in heavy rain."]], guides: ["carbon-fibre-vs-carbon-look"],
  },
  "fog-lamps": {
    title: "Projector LED Fog Lamps for Cars in India", description: "3 inch Bi-LED projector fog lamps with 3 light colours, drivers and brackets. Universal fit. Ships across India, with partial COD.",
    body: "## Yellow or white?\n\nMany drivers prefer warm yellow in rain and fog, and white on a clear night. A lamp with three colours lets you choose. Aim fog lamps low, so they light the road and do not dazzle others.",
    faqs: [["Will they fit my bumper?", "The lamps come with brackets and are universal. Measure your fog lamp opening and share a photo with our team."], ["Who should fit them?", "An auto electrician, because the lamps need wiring."]], guides: ["how-to-check-car-parts-fit"],
  },
  "exterior-trims": {
    title: "Mirror Caps, Grilles, Louvres and Logos for Cars", description: "Batman mirror caps, grilles, window louvres, eyelids and black or carbon logos for the Polo, Virtus, Slavia and Swift. Ships across India.",
    body: "## Small parts, clear change\n\nMirror caps, logos and louvres are the easiest way to give a car a darker look. Keep one finish across the car, either gloss black or carbon-look, so the details belong together.",
    faqs: [["Are mirror caps a full mirror?", "No. They are the outer covers, sold as a left and right pair."], ["Do the logos fit the original place?", "They are listed for the car named on the product page. Tell us your model year to confirm."]], guides: ["carbon-fibre-vs-carbon-look", "how-to-check-car-parts-fit"],
  },
  "interior-accessories": {
    title: "Car Interior Accessories in India", description: "Carbon fibre steering wheels, gear knobs, gauge pods and seat belt pads for cars. Ships across India, with partial COD for retail customers.",
    body: "## Start with what you touch\n\nThe [steering wheel](/category/steering-wheels) makes the biggest difference, because your hands are on it for the whole drive. A [gear knob](/category/gear-knobs) and [seat belt pads](/category/seat-belt-pads) are smaller and simpler changes.",
    faqs: [["Which interior part is the easiest to fit?", "Seat belt pads. They wrap around the belt and need no tools."], ["Can I fit a steering wheel myself?", "We advise against it. The steering wheel holds the driver airbag, so use an experienced workshop."]], guides: ["carbon-fibre-vs-carbon-look"],
  },
  "steering-wheels": {
    title: "Carbon Fibre Steering Wheels for Cars in India", description: "Carbon fibre and carbon-look steering wheels for the Swift, Polo, Virtus, Thar, Endeavour, Fortuner and Innova. Ships across India.",
    body: "## Three choices\n\n- **Carbon-look:** the style of carbon at a simpler specification.\n- **Carbon fibre:** the real material at the top and bottom of the wheel.\n- **Carbon fibre with shift lights:** lights at the top follow the engine speed.\n\nSteering wheels differ in buttons, wiring and airbag shape. Send us your car's model, year and a photo of your present wheel. Have an experienced workshop do the fitting, because the wheel holds the driver airbag.",
    faqs: [["Will my steering buttons still work?", "It depends on the wheel and your car. Share a photo of your present wheel, and our team will confirm before you order."], ["Is the airbag included?", "It depends on the product. The LC300 style carbon fibre wheel for Toyota is listed with the airbag and buttons included. Ask our team about the others."], ["Is it real carbon fibre?", "The product name tells you. Wheels named carbon-look have a carbon-style finish and are not real carbon fibre."]], guides: ["carbon-fibre-vs-carbon-look", "how-to-check-car-parts-fit"],
  },
  "bmw-steering-wheels": {
    title: "BMW M Style Steering Wheel in India", description: "Flat-bottom M style steering wheel for compatible BMW models, with carbon weave, perforated grips and shift paddles. Ships across India.",
    body: "## Check your BMW first\n\nBMW steering wheels differ by model, year and options such as heating, lane assist and paddles. Send our team your model, year and a photo of your present wheel. Look at the spokes and buttons, because these show most of the differences.",
    faqs: [["Which BMW models does it fit?", "It suits compatible BMW models. Our team confirms yours from the model, year and a photo."], ["Does it have paddles?", "Yes, shift paddles marked + and − are shown on the wheel."]], guides: ["carbon-fibre-vs-carbon-look"],
  },
  "gear-knobs": {
    title: "Katana Gear Knobs for Cars in India", description: "Katana sword handle gear knob in red or black wrap, with adapter sleeves, grub screws and hex key. Universal fit. Ships across India.",
    body: "## Will it fit your gear lever?\n\nThe adapter sleeves help the knob fit gear levers of different widths. Cars with a reverse lock-out ring or an automatic selector need a check first. A photo of your gear lever is the quickest way.",
    faqs: [["Can I use it in an automatic car?", "Many automatic selectors have a release button in the knob, so a universal knob may not work. Ask our team first."], ["Do I need tools?", "The grub screws are tightened with the hex key in the box."]], guides: ["how-to-check-car-parts-fit"],
  },
  "gauges-and-pillar-pods": {
    title: "Triple Gauge A-Pillar Pod for Cars in India", description: "A-pillar pod with RPM, volt and temperature gauges and backlit dials, in gloss black. Universal fit. Ships across India, with partial COD.",
    body: "## What the three gauges show\n\n- **RPM:** the engine speed\n- **Volt:** the battery and charging voltage\n- **Temperature:** a reading in °C\n\nThe pod is fixed to the pillar beside the windscreen. Keep your view of the road clear, and keep it away from a curtain airbag if your car has one there.",
    faqs: [["Left or right side?", "Both versions are shown in the photos. Tell our team which side you need."], ["Who should connect the gauges?", "An auto electrician, because the gauges need power and signals from the car."]],
  },
  "seat-belt-pads": {
    title: "Seat Belt Pads for Cars in India", description: "Soft black seat belt pads with embroidered Sparco branding, sold as a pair. Universal fit and no tools needed. Ships across India.",
    body: "## More comfort on long drives\n\nA pad covers the edge of the belt at your shoulder and neck. Keep the belt flat and close to your body, and make sure it still pulls back freely.",
    faqs: [["How many are in a pack?", "Two pads, one for each front seat belt."], ["Do they fit all cars?", "They are universal and wrap around the shoulder part of the belt."]],
  },
  "interior-trims": {
    title: "Car Interior Trims and Badges in India", description: "GT steering badge for the Volkswagen Virtus in red edge or carbon pattern. A small detail for your cabin. Ships across India.",
    body: "## Match the details\n\nChoose a trim that repeats a colour you already have in the cabin, such as red stitching or a carbon pattern. Clean the surface well before you fix any badge.",
    faqs: [["Will the badge fit other Volkswagen cars?", "It is listed for the Virtus. Ask our team about other models."]],
  },
};
