-- The owner's product catalogue, written from the supplied photographs.
-- Only details visible in the photos or printed on the packaging are stated.
-- Photos ship with the website in public/catalogue and can be replaced in the admin panel.

insert into public.categories (parent_id, name, slug, description, sort_order)
select p.id, v.name, v.slug, v.description, v.sort_order from (values
  ('exterior-styling', 'Fog Lamps', 'fog-lamps', 'Explore projector fog lamps that add a modern look to the front of your car.', 5),
  ('interior-accessories', 'Gauges and Pillar Pods', 'gauges-and-pillar-pods', 'Add illuminated gauges and pillar pods for a motorsport-inspired cabin.', 3),
  ('interior-accessories', 'Seat Belt Pads', 'seat-belt-pads', 'Soft seat belt pads with racing-inspired styling.', 4)
) v(parent, name, slug, description, sort_order) join public.categories p on p.slug = v.parent;

insert into public.car_brands (name, slug) values ('Lamborghini', 'lamborghini'), ('BMW', 'bmw');
insert into public.car_models (brand_id, name, slug) select id, 'Urus', 'urus' from public.car_brands where slug = 'lamborghini';

insert into public.media (id, kind, path, widths, width, height, mime, title, alt) values
  ('00000000-0000-4000-a000-000000000101', 'image', '/catalogue/urus-body-kit-front', '{480,960,1280}', 1280, 1254, 'image/webp', 'Body Kit for Lamborghini Urus', 'Orange Lamborghini Urus fitted with the black body kit, front view'),
  ('00000000-0000-4000-a000-000000000102', 'image', '/catalogue/urus-body-kit-rear', '{480,960,1265}', 1265, 1109, 'image/webp', 'Body Kit for Lamborghini Urus', 'Orange Lamborghini Urus fitted with the black body kit, rear view'),
  ('00000000-0000-4000-a000-000000000103', 'image', '/catalogue/urus-body-kit-parts', '{480,932}', 932, 935, 'image/webp', 'Body Kit for Lamborghini Urus', 'All body kit parts laid out on the floor, including bonnet, splitter, skirts and diffuser'),
  ('00000000-0000-4000-a000-000000000104', 'image', '/catalogue/bmw-m-steering-wheel-1', '{480,960}', 960, 1120, 'image/webp', 'BMW M Style Steering Wheel, Carbon Weave', 'BMW M style steering wheel with carbon weave and tri-colour stripe, front view'),
  ('00000000-0000-4000-a000-000000000105', 'image', '/catalogue/bmw-m-steering-wheel-2', '{480,960}', 960, 960, 'image/webp', 'BMW M Style Steering Wheel, Carbon Weave', 'BMW M style steering wheel held in hand, showing perforated grips and paddles'),
  ('00000000-0000-4000-a000-000000000106', 'image', '/catalogue/akrapovic-forged-carbon-dual-tip', '{480,900}', 900, 900, 'image/webp', 'Akrapovič Dual Exhaust Tip, Forged Carbon Look', 'Akrapovič branded dual exhaust tip with forged carbon pattern sleeves'),
  ('00000000-0000-4000-a000-000000000107', 'image', '/catalogue/remote-exhaust-valve-kit', '{480,960,1208}', 1208, 1208, 'image/webp', 'Remote-Control Exhaust Valve Kit', 'Remote-control exhaust valve kit with valve, blue control box, two remotes, hose and power cable'),
  ('00000000-0000-4000-a000-000000000108', 'image', '/catalogue/splitter-set-black-red', '{480,960,1508}', 1508, 1508, 'image/webp', 'Front Splitter and Side Skirt Set, Black and Red', 'Five-piece gloss black front splitter and side skirt set with red accents'),
  ('00000000-0000-4000-a000-000000000109', 'image', '/catalogue/iphcar-m617-fog-lamps', '{480,960,1274}', 1274, 1280, 'image/webp', 'iPHCAR M617 Bi-LED Projector Fog Lamps, 3 Colours', 'iPHCAR M617 Bi-LED fog lamps with box, drivers and brackets'),
  ('00000000-0000-4000-a000-000000000110', 'image', '/catalogue/pillar-gauge-pods-1', '{480,960}', 960, 1150, 'image/webp', 'Triple Gauge A-Pillar Pod: RPM, Volt and Temperature', 'Two triple gauge A-pillar pods with illuminated dials, top view'),
  ('00000000-0000-4000-a000-000000000111', 'image', '/catalogue/pillar-gauge-pods-2', '{480,960}', 960, 960, 'image/webp', 'Triple Gauge A-Pillar Pod: RPM, Volt and Temperature', 'Triple gauge pods showing illuminated RPM dials'),
  ('00000000-0000-4000-a000-000000000112', 'image', '/catalogue/katana-gear-knob', '{480,940}', 940, 940, 'image/webp', 'Katana Gear Knob', 'Red katana gear knob in hand with black version, adapter sleeves and hex key'),
  ('00000000-0000-4000-a000-000000000113', 'image', '/catalogue/hks-dual-tip-oval', '{480,900}', 900, 900, 'image/webp', 'HKS Dual Exhaust Tip, Burnt Blue, Squared Oval', 'HKS branded dual exhaust tip with squared-oval outlets and burnt blue finish'),
  ('00000000-0000-4000-a000-000000000114', 'image', '/catalogue/hks-dual-tip-round', '{480,860}', 860, 860, 'image/webp', 'HKS Dual Exhaust Tip, Burnt Blue, Round', 'HKS branded dual exhaust tip with round outlets and burnt blue finish'),
  ('00000000-0000-4000-a000-000000000115', 'image', '/catalogue/hks-single-tip', '{480,860}', 860, 860, 'image/webp', 'HKS Single Exhaust Tip, Burnt Blue, Wide Oval', 'HKS branded single wide-oval exhaust tip with burnt blue finish'),
  ('00000000-0000-4000-a000-000000000116', 'image', '/catalogue/air-intake-kit-1', '{480,920}', 920, 920, 'image/webp', 'Air Intake Kit with Cone Filter, Red', 'Air intake kit with red pipe, black cone filter and blue hose'),
  ('00000000-0000-4000-a000-000000000117', 'image', '/catalogue/air-intake-kit-2', '{480,960,980}', 980, 980, 'image/webp', 'Air Intake Kit with Cone Filter, Red', 'Air intake kit held in hand'),
  ('00000000-0000-4000-a000-000000000118', 'image', '/catalogue/kn-air-filter-1', '{480,960,1040}', 1040, 1040, 'image/webp', 'K&N Cone Air Filter 14084-2', 'K&N branded cone air filter held next to its box'),
  ('00000000-0000-4000-a000-000000000119', 'image', '/catalogue/kn-air-filter-2', '{480,960,1110}', 1110, 1110, 'image/webp', 'K&N Cone Air Filter 14084-2', 'K&N branded cone air filter beside its box, showing the inlet'),
  ('00000000-0000-4000-a000-000000000120', 'image', '/catalogue/sparco-belt-pads', '{480,960,1052}', 1052, 1100, 'image/webp', 'Sparco Seat Belt Pads, Pair', 'Black Sparco seat belt pads with white embroidery');

-- Body Kit for Lamborghini Urus
insert into public.products (name, sku, slug, category_id, short_description, description, colour, finish, package_contents, installation_info, road_use_note, is_universal, is_featured, featured_order, is_new_arrival, status, published_at)
select 'Body Kit for Lamborghini Urus', 'EAC-01001', 'lamborghini-urus-carbon-look-body-kit', id, 'A complete exterior styling kit for the Lamborghini Urus, from bonnet and front lip to side skirts, wheel-arch trims and rear diffuser.',
  'Give the Urus a sharper, more aggressive presence from every angle. This coordinated kit replaces or adds to the key exterior panels, so the front, sides and rear follow one consistent design.

The parts carry a gloss finish with a visible carbon-style weave that contrasts strongly with the body colour, as shown on the orange car.',
  'Gloss black with visible carbon-style weave', 'Gloss', 'Parts shown in the photo:

- Bonnet with sculpted vents
- Front lip and front splitter sections
- Front bumper intake trims
- Side skirts with extensions
- Wheel-arch trims
- Mirror covers
- Rear diffuser
- Rear spoilers

Please confirm the exact list of parts with our team before ordering.',
  'Professional fitting is strongly recommended. Large panels need careful alignment.', '', false, true, 1, true, 'published', now() - interval '0 minutes'
from public.categories where slug = 'full-car-body-kits';
insert into public.product_specifications (product_id, label, value, sort_order) values
  ((select id from public.products where slug = 'lamborghini-urus-carbon-look-body-kit'), 'Kit type', 'Multi-piece exterior body kit', 1);
insert into public.product_media (product_id, media_id, sort_order, is_cover) values
  ((select id from public.products where slug = 'lamborghini-urus-carbon-look-body-kit'), '00000000-0000-4000-a000-000000000101', 1, true),
  ((select id from public.products where slug = 'lamborghini-urus-carbon-look-body-kit'), '00000000-0000-4000-a000-000000000102', 2, false),
  ((select id from public.products where slug = 'lamborghini-urus-carbon-look-body-kit'), '00000000-0000-4000-a000-000000000103', 3, false);
insert into public.product_compatibility (product_id, brand_id, model_id)
select (select id from public.products where slug = 'lamborghini-urus-carbon-look-body-kit'), brand_id, id from public.car_models where slug = 'urus';

-- BMW M Style Steering Wheel, Carbon Weave
insert into public.products (name, sku, slug, category_id, short_description, description, colour, finish, package_contents, installation_info, road_use_note, is_universal, is_featured, featured_order, is_new_arrival, status, published_at)
select 'BMW M Style Steering Wheel, Carbon Weave', 'EAC-01002', 'bmw-m-style-carbon-steering-wheel', id, 'Flat-bottom M style steering wheel with gloss carbon weave, perforated grips, shift paddles and a tri-colour centre stripe.',
  'Bring a motorsport feel to the part of your car you touch most. The gloss carbon weave runs across the top, bottom and centre spoke, while perforated grips on both sides give a secure, comfortable hold.

- Flat-bottom shape with contoured thumb rests
- Tri-colour stripe at the 12 o''clock position
- Shift paddles marked + and −
- Multifunction buttons, including M1 and M2
- Contrast stitching and silver spoke trim',
  'Black with blue and red centre stripe', 'Gloss carbon weave with perforated black grips', '',
  'The steering wheel is a safety-critical part. It must be fitted by a qualified professional who is trained to work with airbags.

Please confirm with our team whether the airbag, buttons and wiring are included, and whether they suit your car.', '', false, true, 2, true, 'published', now() - interval '1 minutes'
from public.categories where slug = 'bmw-steering-wheels';
insert into public.product_specifications (product_id, label, value, sort_order) values
  ((select id from public.products where slug = 'bmw-m-style-carbon-steering-wheel'), 'Shape', 'Flat bottom', 1),
  ((select id from public.products where slug = 'bmw-m-style-carbon-steering-wheel'), 'Shift paddles', 'Yes, as shown', 2);
insert into public.product_media (product_id, media_id, sort_order, is_cover) values
  ((select id from public.products where slug = 'bmw-m-style-carbon-steering-wheel'), '00000000-0000-4000-a000-000000000104', 1, true),
  ((select id from public.products where slug = 'bmw-m-style-carbon-steering-wheel'), '00000000-0000-4000-a000-000000000105', 2, false);

-- Akrapovič Dual Exhaust Tip, Forged Carbon Look
insert into public.products (name, sku, slug, category_id, short_description, description, colour, finish, package_contents, installation_info, road_use_note, is_universal, is_featured, featured_order, is_new_arrival, status, published_at)
select 'Akrapovič Dual Exhaust Tip, Forged Carbon Look', 'EAC-01003', 'akrapovic-dual-exhaust-tip-forged-carbon', id, 'Y-shaped dual exhaust tip with forged carbon pattern sleeves, matte black pipework and Akrapovič branding.',
  'Two round outlets wrapped in a marbled forged carbon pattern give the rear of your car an unmistakable look. The matte black Y-pipe keeps the focus on the sleeves.

- Twin round outlets
- Forged carbon pattern, so every piece looks slightly different
- Clamp-on fitting with a slotted inlet
- Akrapovič logo on each sleeve',
  'Matte black with forged carbon pattern', 'Matte black pipe, gloss sleeves', '',
  'Tell our team your exhaust pipe''s outer diameter so we can confirm the fit.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, true, 3, true, 'published', now() - interval '2 minutes'
from public.categories where slug = 'dual-tip-exhausts';
insert into public.product_specifications (product_id, label, value, sort_order) values
  ((select id from public.products where slug = 'akrapovic-dual-exhaust-tip-forged-carbon'), 'Outlets', '2, round', 1),
  ((select id from public.products where slug = 'akrapovic-dual-exhaust-tip-forged-carbon'), 'Fitting', 'Clamp-on', 2);
insert into public.product_media (product_id, media_id, sort_order, is_cover) values
  ((select id from public.products where slug = 'akrapovic-dual-exhaust-tip-forged-carbon'), '00000000-0000-4000-a000-000000000106', 1, true);

-- Remote-Control Exhaust Valve Kit
insert into public.products (name, sku, slug, category_id, short_description, description, colour, finish, package_contents, installation_info, road_use_note, is_universal, is_featured, featured_order, is_new_arrival, status, published_at)
select 'Remote-Control Exhaust Valve Kit', 'EAC-01004', 'remote-control-exhaust-valve-kit', id, 'Open or close your exhaust valve from a key-fob remote. Supplied with valve, control box, two remotes, hose and power cable.',
  'Choose how your car sounds. Press a button to open the valve for a fuller exhaust note, or close it for quieter driving, on compatible exhaust setups.

The valve is opened and closed by a vacuum actuator, managed by the control box and its two wireless remotes.',
  'Blue control box', '', '- Exhaust valve with vacuum actuator
- Control box with antenna
- 2 key-fob remotes with clips
- Blue vacuum hose
- Brass T-connector
- Power cable with 12 V socket plug
- Pipe bend
- Pipe reducer',
  'The valve must be welded or clamped into the exhaust pipe by a professional. Share your pipe diameter with our team to confirm the size.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, true, 4, false, 'published', now() - interval '3 minutes'
from public.categories where slug = 'remote-controlled-exhaust-valve-kits';
insert into public.product_specifications (product_id, label, value, sort_order) values
  ((select id from public.products where slug = 'remote-control-exhaust-valve-kit'), 'Control', 'Wireless ON/OFF remote', 1),
  ((select id from public.products where slug = 'remote-control-exhaust-valve-kit'), 'Valve operation', 'Vacuum actuator', 2);
insert into public.product_media (product_id, media_id, sort_order, is_cover) values
  ((select id from public.products where slug = 'remote-control-exhaust-valve-kit'), '00000000-0000-4000-a000-000000000107', 1, true);

-- Front Splitter and Side Skirt Set, Black and Red
insert into public.products (name, sku, slug, category_id, short_description, description, colour, finish, package_contents, installation_info, road_use_note, is_universal, is_featured, featured_order, is_new_arrival, status, published_at)
select 'Front Splitter and Side Skirt Set, Black and Red', 'EAC-01005', 'front-splitter-side-skirt-set-black-red', id, 'Five-piece styling set with a three-section front splitter and two side skirt extensions in gloss black with red accents.',
  'Lower, wider and sharper. This set adds a layered front splitter and matching side skirt extensions, so the styling flows from the front bumper along the sides of the car.

The red lower lip on the centre section and the fine red edge on the corners stand out against the gloss black finish.',
  'Gloss black with red accents', 'Gloss', '- 1 front splitter centre section with red lower lip
- 2 front splitter corner sections
- 2 side skirt extensions',
  'Ask our team about the fixing method and hardware for your bumper. Professional fitting is recommended.', '', false, true, 5, false, 'published', now() - interval '4 minutes'
from public.categories where slug = 'splitters';
insert into public.product_specifications (product_id, label, value, sort_order) values
  ((select id from public.products where slug = 'front-splitter-side-skirt-set-black-red'), 'Pieces', '5', 1);
insert into public.product_media (product_id, media_id, sort_order, is_cover) values
  ((select id from public.products where slug = 'front-splitter-side-skirt-set-black-red'), '00000000-0000-4000-a000-000000000108', 1, true);

-- iPHCAR M617 Bi-LED Projector Fog Lamps, 3 Colours
insert into public.products (name, sku, slug, category_id, short_description, description, colour, finish, package_contents, installation_info, road_use_note, is_universal, is_featured, featured_order, is_new_arrival, status, published_at)
select 'iPHCAR M617 Bi-LED Projector Fog Lamps, 3 Colours', 'EAC-01006', 'iphcar-m617-bi-led-projector-fog-lamps', id, 'Pair of 3.0-inch Bi-LED projector fog lamps with three light colours, drivers and mounting brackets.',
  'Upgrade your fog lamps with a projector lens and three selectable light colours. Each lamp has a finned heat sink and a separate driver unit.

The technical details below are taken from the manufacturer''s packaging.',
  'Black housing', '', '- 2 fog lamps with drivers
- 2 sets of mounting brackets
- Screws and washers
- Printed leaflet',
  'Electrical connection by a professional is recommended. Ask our team to confirm the bracket fit for your bumper.', 'Lamp colour, brightness and alignment must comply with the rules that apply to your vehicle.', false, true, 6, true, 'published', now() - interval '5 minutes'
from public.categories where slug = 'fog-lamps';
insert into public.product_specifications (product_id, label, value, sort_order) values
  ((select id from public.products where slug = 'iphcar-m617-bi-led-projector-fog-lamps'), 'Model', 'M617', 1),
  ((select id from public.products where slug = 'iphcar-m617-bi-led-projector-fog-lamps'), 'Lens size', '3.0 inch', 2),
  ((select id from public.products where slug = 'iphcar-m617-bi-led-projector-fog-lamps'), 'Voltage', '10–18 V', 3),
  ((select id from public.products where slug = 'iphcar-m617-bi-led-projector-fog-lamps'), 'Colour temperature', '3000K–5500K', 4),
  ((select id from public.products where slug = 'iphcar-m617-bi-led-projector-fog-lamps'), 'Water protection', 'IP67', 5);
insert into public.product_media (product_id, media_id, sort_order, is_cover) values
  ((select id from public.products where slug = 'iphcar-m617-bi-led-projector-fog-lamps'), '00000000-0000-4000-a000-000000000109', 1, true);

-- Triple Gauge A-Pillar Pod: RPM, Volt and Temperature
insert into public.products (name, sku, slug, category_id, short_description, description, colour, finish, package_contents, installation_info, road_use_note, is_universal, is_featured, featured_order, is_new_arrival, status, published_at)
select 'Triple Gauge A-Pillar Pod: RPM, Volt and Temperature', 'EAC-01007', 'triple-gauge-a-pillar-pod-rpm-volt-temperature', id, 'Gloss black A-pillar pod with three illuminated dials for engine speed, battery voltage and temperature.',
  'Keep key readings in your line of sight and give your cabin a true motorsport look. Three backlit dials sit one above the other in a gloss black pod shaped to follow the A-pillar.

- RPM dial marked 0 to 8 (x1000)
- Voltmeter marked 8 to 18 V
- Temperature dial in °C
- Red needles with blue and white markings

The photos show left-side and right-side versions. Tell our team which side you need.',
  'Gloss black pod, blue, white and red dial lighting', 'Gloss', '',
  'Requires wiring to your car''s electrical system and a temperature sensor connection. Professional fitting is recommended.', '', false, true, 7, false, 'published', now() - interval '6 minutes'
from public.categories where slug = 'gauges-and-pillar-pods';
insert into public.product_specifications (product_id, label, value, sort_order) values
  ((select id from public.products where slug = 'triple-gauge-a-pillar-pod-rpm-volt-temperature'), 'Dials', '3: RPM, volt, temperature', 1),
  ((select id from public.products where slug = 'triple-gauge-a-pillar-pod-rpm-volt-temperature'), 'RPM range', '0–8 (x1000)', 2),
  ((select id from public.products where slug = 'triple-gauge-a-pillar-pod-rpm-volt-temperature'), 'Voltmeter range', '8–18 V', 3);
insert into public.product_media (product_id, media_id, sort_order, is_cover) values
  ((select id from public.products where slug = 'triple-gauge-a-pillar-pod-rpm-volt-temperature'), '00000000-0000-4000-a000-000000000110', 1, true),
  ((select id from public.products where slug = 'triple-gauge-a-pillar-pod-rpm-volt-temperature'), '00000000-0000-4000-a000-000000000111', 2, false);

-- Katana Gear Knob
insert into public.products (name, sku, slug, category_id, short_description, description, colour, finish, package_contents, installation_info, road_use_note, is_universal, is_featured, featured_order, is_new_arrival, status, published_at)
select 'Katana Gear Knob', 'EAC-01008', 'katana-gear-knob', id, 'Samurai sword handle gear knob with woven wrap and ornate gold-tone guard. Available in red or black.',
  'A conversation starter in any cabin. The handle follows the look of a traditional katana, with a criss-cross woven wrap, decorative inlays and a detailed gold-tone guard above a polished metal base.

Choose red wrap with black diamonds, or black wrap with red diamonds. Tell our team which colour you would like.',
  'Red or black wrap with gold-tone guard', '', '- 1 katana gear knob
- Adapter sleeves
- Grub screws
- Hex key',
  'Slides over the gear lever with the matching adapter sleeve and is locked with grub screws. Ask our team to confirm the fit for your gear lever.', '', false, true, 8, false, 'published', now() - interval '7 minutes'
from public.categories where slug = 'gear-knobs';
insert into public.product_media (product_id, media_id, sort_order, is_cover) values
  ((select id from public.products where slug = 'katana-gear-knob'), '00000000-0000-4000-a000-000000000112', 1, true);

-- HKS Dual Exhaust Tip, Burnt Blue, Squared Oval
insert into public.products (name, sku, slug, category_id, short_description, description, colour, finish, package_contents, installation_info, road_use_note, is_universal, is_featured, featured_order, is_new_arrival, status, published_at)
select 'HKS Dual Exhaust Tip, Burnt Blue, Squared Oval', 'EAC-01009', 'hks-dual-exhaust-tip-burnt-blue-oval', id, 'Dual exhaust tip with squared-oval outlets, a burnt blue colour fade and HKS branding.',
  'Blue, violet and gold tones fade into polished metal for the heat-treated look popular on tuned cars. Two wide squared-oval outlets give the rear bumper a fuller appearance.

- Twin squared-oval outlets on a Y-pipe
- Engraved HKS branding
- Bolt-on fitting',
  'Burnt blue fading to polished silver', 'Polished', '',
  'Tell our team your exhaust pipe''s outer diameter so we can confirm the fit.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, false, 0, false, 'published', now() - interval '8 minutes'
from public.categories where slug = 'dual-tip-exhausts';
insert into public.product_specifications (product_id, label, value, sort_order) values
  ((select id from public.products where slug = 'hks-dual-exhaust-tip-burnt-blue-oval'), 'Outlets', '2, squared oval', 1),
  ((select id from public.products where slug = 'hks-dual-exhaust-tip-burnt-blue-oval'), 'Fitting', 'Bolt-on', 2);
insert into public.product_media (product_id, media_id, sort_order, is_cover) values
  ((select id from public.products where slug = 'hks-dual-exhaust-tip-burnt-blue-oval'), '00000000-0000-4000-a000-000000000113', 1, true);

-- HKS Dual Exhaust Tip, Burnt Blue, Round
insert into public.products (name, sku, slug, category_id, short_description, description, colour, finish, package_contents, installation_info, road_use_note, is_universal, is_featured, featured_order, is_new_arrival, status, published_at)
select 'HKS Dual Exhaust Tip, Burnt Blue, Round', 'EAC-01010', 'hks-dual-exhaust-tip-burnt-blue-round', id, 'Dual exhaust tip with round outlets, a burnt blue colour fade and HKS branding.',
  'A classic twin round outlet with a vivid burnt blue finish. The colour shifts from deep blue through violet and gold into polished metal as the light changes.

- Twin round outlets on a curved Y-pipe
- Engraved HKS branding
- Screw-fixed inlet',
  'Burnt blue fading to polished silver', 'Polished', '',
  'Tell our team your exhaust pipe''s outer diameter so we can confirm the fit.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, false, 0, false, 'published', now() - interval '9 minutes'
from public.categories where slug = 'dual-tip-exhausts';
insert into public.product_specifications (product_id, label, value, sort_order) values
  ((select id from public.products where slug = 'hks-dual-exhaust-tip-burnt-blue-round'), 'Outlets', '2, round', 1),
  ((select id from public.products where slug = 'hks-dual-exhaust-tip-burnt-blue-round'), 'Fitting', 'Screw-fixed', 2);
insert into public.product_media (product_id, media_id, sort_order, is_cover) values
  ((select id from public.products where slug = 'hks-dual-exhaust-tip-burnt-blue-round'), '00000000-0000-4000-a000-000000000114', 1, true);

-- HKS Single Exhaust Tip, Burnt Blue, Wide Oval
insert into public.products (name, sku, slug, category_id, short_description, description, colour, finish, package_contents, installation_info, road_use_note, is_universal, is_featured, featured_order, is_new_arrival, status, published_at)
select 'HKS Single Exhaust Tip, Burnt Blue, Wide Oval', 'EAC-01011', 'hks-single-exhaust-tip-burnt-blue-oval', id, 'Wide oval single exhaust tip with a burnt blue colour fade and HKS branding.',
  'One wide outlet, one bold statement. The body flares out to a large oval opening, finished in a burnt blue fade that runs from polished metal through gold and violet to deep blue.

- Wide oval outlet
- Engraved HKS branding
- Screw-fixed inlet',
  'Burnt blue fading to polished silver', 'Polished', '',
  'Tell our team your exhaust pipe''s outer diameter so we can confirm the fit.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, false, 0, false, 'published', now() - interval '10 minutes'
from public.categories where slug = 'single-tip-exhausts';
insert into public.product_specifications (product_id, label, value, sort_order) values
  ((select id from public.products where slug = 'hks-single-exhaust-tip-burnt-blue-oval'), 'Outlets', '1, wide oval', 1),
  ((select id from public.products where slug = 'hks-single-exhaust-tip-burnt-blue-oval'), 'Fitting', 'Screw-fixed', 2);
insert into public.product_media (product_id, media_id, sort_order, is_cover) values
  ((select id from public.products where slug = 'hks-single-exhaust-tip-burnt-blue-oval'), '00000000-0000-4000-a000-000000000115', 1, true);

-- Air Intake Kit with Cone Filter, Red
insert into public.products (name, sku, slug, category_id, short_description, description, colour, finish, package_contents, installation_info, road_use_note, is_universal, is_featured, featured_order, is_new_arrival, status, published_at)
select 'Air Intake Kit with Cone Filter, Red', 'EAC-01012', 'air-intake-kit-with-cone-filter-red', id, 'Air intake kit with a red metallic pipe, black cone filter, coupler, breather hose and clamps.',
  'Add colour and character to your engine bay. A curved metallic red pipe connects to a pleated black cone filter, finished with a red coupler and a bright blue breather hose.',
  'Red pipe, black filter, blue hose', '', '- Curved intake pipe
- Cone air filter
- Red coupler
- Blue breather hose
- Hose clamps',
  'Engine bay layouts differ. Share your car''s model and engine with our team to confirm the fit. Professional fitting is recommended.', 'Intake modifications must comply with the noise and emission rules that apply to your vehicle.', false, false, 0, false, 'published', now() - interval '11 minutes'
from public.categories where slug = 'air-filters';
insert into public.product_media (product_id, media_id, sort_order, is_cover) values
  ((select id from public.products where slug = 'air-intake-kit-with-cone-filter-red'), '00000000-0000-4000-a000-000000000116', 1, true),
  ((select id from public.products where slug = 'air-intake-kit-with-cone-filter-red'), '00000000-0000-4000-a000-000000000117', 2, false);

-- K&N Cone Air Filter 14084-2
insert into public.products (name, sku, slug, category_id, short_description, description, colour, finish, package_contents, installation_info, road_use_note, is_universal, is_featured, featured_order, is_new_arrival, status, published_at)
select 'K&N Cone Air Filter 14084-2', 'EAC-01013', 'kn-cone-air-filter-14084-2', id, 'Black cone air filter with K&N branding, supplied in its box. Marked washable and reusable on the packaging.',
  'A pleated cone filter with a wide flanged base and moulded rubber top, for compatible intake setups.

The packaging describes the filter as washable and reusable.',
  'Black', '', '',
  'Tell our team your intake pipe diameter so we can confirm the fit.', '', false, false, 0, false, 'published', now() - interval '12 minutes'
from public.categories where slug = 'air-filters';
insert into public.product_specifications (product_id, label, value, sort_order) values
  ((select id from public.products where slug = 'kn-cone-air-filter-14084-2'), 'Number on box', '14084-2', 1),
  ((select id from public.products where slug = 'kn-cone-air-filter-14084-2'), 'Shape', 'Cone', 2);
insert into public.product_media (product_id, media_id, sort_order, is_cover) values
  ((select id from public.products where slug = 'kn-cone-air-filter-14084-2'), '00000000-0000-4000-a000-000000000118', 1, true),
  ((select id from public.products where slug = 'kn-cone-air-filter-14084-2'), '00000000-0000-4000-a000-000000000119', 2, false);

-- Sparco Seat Belt Pads, Pair
insert into public.products (name, sku, slug, category_id, short_description, description, colour, finish, package_contents, installation_info, road_use_note, is_universal, is_featured, featured_order, is_new_arrival, status, published_at)
select 'Sparco Seat Belt Pads, Pair', 'EAC-01014', 'sparco-seat-belt-pads', id, 'Pair of soft black seat belt pads with embroidered Sparco branding.',
  'Soft padding between you and the seat belt, with a racing-inspired look. Each pad has the Sparco name embroidered in white.',
  'Black with white embroidery', '', '- 2 seat belt pads',
  'Wraps around the shoulder section of the belt. Make sure the belt still moves freely and lies flat after fitting.', '', true, false, 0, false, 'published', now() - interval '13 minutes'
from public.categories where slug = 'seat-belt-pads';
insert into public.product_media (product_id, media_id, sort_order, is_cover) values
  ((select id from public.products where slug = 'sparco-seat-belt-pads'), '00000000-0000-4000-a000-000000000120', 1, true);

select setval('public.product_sku_seq', 1014);

insert into public.gallery_items (category_id, media_id, title, description, sort_order)
select c.id, v.media::uuid, v.title, v.description, v.ord from (values
  ('00000000-0000-4000-a000-000000000101', 'Lamborghini Urus body kit, front', 'Bonnet, front splitter and intake trims in gloss black.', 1),
  ('00000000-0000-4000-a000-000000000102', 'Lamborghini Urus body kit, rear', 'Rear diffuser, spoilers and wheel-arch trims.', 2),
  ('00000000-0000-4000-a000-000000000105', 'BMW M style steering wheel', 'Carbon weave, perforated grips and shift paddles.', 3),
  ('00000000-0000-4000-a000-000000000110', 'Triple gauge A-pillar pods', 'RPM, volt and temperature dials, lit up.', 4),
  ('00000000-0000-4000-a000-000000000114', 'Burnt blue dual exhaust tip', 'The colour shifts from blue to gold in the light.', 5),
  ('00000000-0000-4000-a000-000000000106', 'Forged carbon look dual tip', 'Every sleeve has its own pattern.', 6)
) v(media, title, description, ord) cross join (select id from public.gallery_categories where slug = 'product-demonstrations') c;
