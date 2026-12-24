-- Products from the owner's Google Drive catalogue (December 2026).
-- Names and photos come from the catalogue. No prices, stock numbers or measurements are invented.

insert into public.categories (parent_id, name, slug, description, sort_order)
select p.id, v.name, v.slug, v.description, v.sort_order from (values
  ('exterior-styling', 'Side Skirts', 'side-skirts', 'Side skirts that give your car a lower, sharper line.', 6),
  ('exterior-styling', 'Rear Diffusers', 'rear-diffusers', 'Finned rear diffusers for a motorsport-inspired rear.', 7),
  ('exterior-styling', 'Headlights and Tail Lights', 'headlights-and-tail-lights', 'Headlamps and tail lamps with modern light designs.', 8),
  ('exterior-styling', 'Carbon Fibre Bonnets', 'bonnets', 'Vented carbon fibre bonnets with a visible weave.', 9),
  ('exterior-styling', 'Mirror Caps, Grilles and Trims', 'exterior-trims', 'Mirror caps, grilles, louvres, logos and other finishing details.', 10),
  ('interior-accessories', 'Steering Wheels', 'steering-wheels', 'Carbon fibre and carbon-look steering wheels for popular cars.', 5),
  ('interior-accessories', 'Interior Trims', 'interior-trims', 'Small details that finish your cabin.', 6),
  ('exhaust-and-performance', 'Valvetronic Exhaust Systems', 'valvetronic-exhaust-systems', 'Mufflers with a remote-controlled valve, so you choose the sound.', 6)
) v(parent, name, slug, description, sort_order) join public.categories p on p.slug = v.parent
on conflict (slug) do nothing;

insert into public.car_brands (name, slug) values ('Maruti Suzuki', 'maruti-suzuki'), ('Volkswagen', 'volkswagen'), ('Skoda', 'skoda'), ('Honda', 'honda'), ('Ford', 'ford'), ('Mahindra', 'mahindra'), ('Toyota', 'toyota')
on conflict do nothing;
insert into public.car_models (brand_id, name, slug)
select b.id, v.name, v.slug from (values ('maruti-suzuki', 'Swift', 'swift'), ('maruti-suzuki', 'Baleno', 'baleno'), ('maruti-suzuki', 'Fronx', 'fronx'), ('volkswagen', 'Polo', 'polo'), ('volkswagen', 'Virtus', 'virtus'), ('skoda', 'Slavia', 'slavia'), ('honda', 'Civic', 'civic'), ('ford', 'Endeavour', 'endeavour'), ('mahindra', 'Thar', 'thar')) v(brand, name, slug)
join public.car_brands b on b.slug = v.brand
on conflict do nothing;

insert into public.media (id, kind, path, widths, width, height, mime, title, alt) values
  ('00000000-0000-4000-a000-000000200000', 'image', '/catalogue/c/0', '{480,600}', 600, 768, 'image/webp', 'Universal Side Skirts, 240 cm, Black and Red', 'Universal Side Skirts, 240 cm, Black and Red, photo 2'),
  ('00000000-0000-4000-a000-000000200001', 'image', '/catalogue/c/1', '{480,584}', 584, 589, 'image/webp', 'Universal Side Skirts, 240 cm, Black and Red', 'Universal Side Skirts, 240 cm, Black and Red'),
  ('00000000-0000-4000-a000-000000200002', 'image', '/catalogue/c/2', '{480,720}', 720, 776, 'image/webp', 'Gloss Black Splitter Set of 5', 'Gloss Black Splitter Set of 5, photo 2'),
  ('00000000-0000-4000-a000-000000200003', 'image', '/catalogue/c/3', '{480,960,1400}', 1400, 1399, 'image/webp', 'Fish Cut Rear Bumper Skirts, Pair', 'Fish Cut Rear Bumper Skirts, Pair'),
  ('00000000-0000-4000-a000-000000200004', 'image', '/catalogue/c/4', '{480,960,1200}', 1200, 1600, 'image/webp', 'Fish Cut Rear Bumper Skirts, Pair', 'Fish Cut Rear Bumper Skirts, Pair, photo 2'),
  ('00000000-0000-4000-a000-000000200005', 'image', '/catalogue/c/5', '{480,960,1400}', 1400, 1547, 'image/webp', 'Rear Bumper Canards, Pair', 'Rear Bumper Canards, Pair, photo 2'),
  ('00000000-0000-4000-a000-000000200006', 'image', '/catalogue/c/6', '{480,960,1400}', 1400, 1400, 'image/webp', 'Rear Bumper Canards, Pair', 'Rear Bumper Canards, Pair'),
  ('00000000-0000-4000-a000-000000200007', 'image', '/catalogue/c/7', '{480,960,1400}', 1400, 1050, 'image/webp', 'Universal Side Skirts, Gloss Black', 'Universal Side Skirts, Gloss Black'),
  ('00000000-0000-4000-a000-000000200008', 'image', '/catalogue/c/8', '{480,960,1400}', 1400, 1418, 'image/webp', 'Carbon-Look Splitter Set of 5', 'Carbon-Look Splitter Set of 5'),
  ('00000000-0000-4000-a000-000000200009', 'image', '/catalogue/c/9', '{480,640}', 640, 1138, 'image/webp', 'Front Rocket Splitter, Gloss Black', 'Front Rocket Splitter, Gloss Black, photo 2'),
  ('00000000-0000-4000-a000-000000200010', 'image', '/catalogue/c/10', '{480,960,1400}', 1400, 1400, 'image/webp', 'Front Rocket Splitter, Gloss Black', 'Front Rocket Splitter, Gloss Black'),
  ('00000000-0000-4000-a000-000000200011', 'image', '/catalogue/c/11', '{480,960,1400}', 1400, 1468, 'image/webp', 'Gloss Black Splitter Set of 5', 'Gloss Black Splitter Set of 5'),
  ('00000000-0000-4000-a000-000000200012', 'image', '/catalogue/c/12', '{480,960,1400}', 1400, 1399, 'image/webp', 'Gloss Black Splitter Set of 5 with Red Edge', 'Gloss Black Splitter Set of 5 with Red Edge'),
  ('00000000-0000-4000-a000-000000200013', 'image', '/catalogue/c/13', '{480,720}', 720, 916, 'image/webp', 'Front Splitter and Side Skirt Set', 'Front Splitter and Side Skirt Set, photo 3'),
  ('00000000-0000-4000-a000-000000200014', 'image', '/catalogue/c/14', '{480,960,989}', 989, 1600, 'image/webp', 'Front Splitter and Side Skirt Set', 'Front Splitter and Side Skirt Set, photo 2'),
  ('00000000-0000-4000-a000-000000200015', 'image', '/catalogue/c/15', '{480,720}', 720, 958, 'image/webp', 'Front Splitter and Side Skirt Set', 'Front Splitter and Side Skirt Set, photo 4'),
  ('00000000-0000-4000-a000-000000200017', 'image', '/catalogue/c/17', '{480,900}', 900, 1600, 'image/webp', 'Universal 6 Fin Rear Diffuser, Small', 'Universal 6 Fin Rear Diffuser, Small'),
  ('00000000-0000-4000-a000-000000200018', 'image', '/catalogue/c/18', '{480,960,1200}', 1200, 1600, 'image/webp', 'Universal 7 Fin Rear Diffuser', 'Universal 7 Fin Rear Diffuser'),
  ('00000000-0000-4000-a000-000000200019', 'image', '/catalogue/c/19', '{480,960,1267}', 1267, 1280, 'image/webp', 'Sedan GT Wing Spoiler', 'Sedan GT Wing Spoiler, photo 2'),
  ('00000000-0000-4000-a000-000000200020', 'image', '/catalogue/c/20', '{480,768}', 768, 1024, 'image/webp', 'Sedan GT Wing Spoiler', 'Sedan GT Wing Spoiler'),
  ('00000000-0000-4000-a000-000000200021', 'image', '/catalogue/c/21', '{480,960,1200}', 1200, 1600, 'image/webp', 'Hatchback Roof Spoiler for Baleno and Fronx', 'Hatchback Roof Spoiler for Baleno and Fronx, photo 3'),
  ('00000000-0000-4000-a000-000000200022', 'image', '/catalogue/c/22', '{480,960,1271}', 1271, 1280, 'image/webp', 'Hatchback Roof Spoiler for Baleno and Fronx', 'Hatchback Roof Spoiler for Baleno and Fronx, photo 2'),
  ('00000000-0000-4000-a000-000000200024', 'image', '/catalogue/c/24', '{480,768}', 768, 768, 'image/webp', 'Hatchback Roof Spoiler for Baleno and Fronx', 'Hatchback Roof Spoiler for Baleno and Fronx'),
  ('00000000-0000-4000-a000-000000200026', 'image', '/catalogue/c/26', '{480,960,1200}', 1200, 1600, 'image/webp', 'Mammoth Big Wing Spoiler', 'Mammoth Big Wing Spoiler'),
  ('00000000-0000-4000-a000-000000200027', 'image', '/catalogue/c/27', '{480,960,1200}', 1200, 1600, 'image/webp', 'Mammoth Big Wing Spoiler', 'Mammoth Big Wing Spoiler, photo 2'),
  ('00000000-0000-4000-a000-000000200028', 'image', '/catalogue/c/28', '{480,720}', 720, 1280, 'image/webp', 'Mammoth Big Wing Spoiler', 'Mammoth Big Wing Spoiler, photo 3'),
  ('00000000-0000-4000-a000-000000200031', 'image', '/catalogue/c/31', '{480,960,1200}', 1200, 1600, 'image/webp', 'Universal Sleek Hatchback Spoiler', 'Universal Sleek Hatchback Spoiler'),
  ('00000000-0000-4000-a000-000000200035', 'image', '/catalogue/c/35', '{480,960,1375}', 1375, 1600, 'image/webp', 'V Cut Sedan Spoiler', 'V Cut Sedan Spoiler, photo 2'),
  ('00000000-0000-4000-a000-000000200037', 'image', '/catalogue/c/37', '{480,960,1312}', 1312, 1600, 'image/webp', 'V Cut Sedan Spoiler', 'V Cut Sedan Spoiler'),
  ('00000000-0000-4000-a000-000000200038', 'image', '/catalogue/c/38', '{480,960,1280}', 1280, 472, 'image/webp', 'V Cut Sedan Spoiler', 'V Cut Sedan Spoiler, photo 3'),
  ('00000000-0000-4000-a000-000000200040', 'image', '/catalogue/c/40', '{480,960,1351}', 1351, 1600, 'image/webp', 'Carbon Fibre Steering Wheel for Ford Endeavour', 'Carbon Fibre Steering Wheel for Ford Endeavour'),
  ('00000000-0000-4000-a000-000000200041', 'image', '/catalogue/c/41', '{480,960,1200}', 1200, 1600, 'image/webp', 'Carbon Fibre Steering Wheel for Mahindra Thar', 'Carbon Fibre Steering Wheel for Mahindra Thar'),
  ('00000000-0000-4000-a000-000000200042', 'image', '/catalogue/c/42', '{480,960,1080}', 1080, 1350, 'image/webp', 'Carbon-Look Steering Wheel for Suzuki Swift', 'Carbon-Look Steering Wheel for Suzuki Swift'),
  ('00000000-0000-4000-a000-000000200043', 'image', '/catalogue/c/43', '{480,960,1080}', 1080, 814, 'image/webp', 'Carbon Fibre Steering Wheel with RPM Shift Lights for Suzuki Swift', 'Carbon Fibre Steering Wheel with RPM Shift Lights for Suzuki Swift, photo 2'),
  ('00000000-0000-4000-a000-000000200044', 'image', '/catalogue/c/44', '{480,960,1080}', 1080, 810, 'image/webp', 'Carbon Fibre Steering Wheel with RPM Shift Lights for Suzuki Swift', 'Carbon Fibre Steering Wheel with RPM Shift Lights for Suzuki Swift'),
  ('00000000-0000-4000-a000-000000200045', 'image', '/catalogue/c/45', '{480,494}', 494, 494, 'image/webp', 'Carbon Fibre Steering Wheel for Suzuki Swift', 'Carbon Fibre Steering Wheel for Suzuki Swift'),
  ('00000000-0000-4000-a000-000000200046', 'image', '/catalogue/c/46', '{480,960,1400}', 1400, 1536, 'image/webp', 'Carbon-Look Steering Wheel for Toyota, LC300 GR Style', 'Carbon-Look Steering Wheel for Toyota, LC300 GR Style'),
  ('00000000-0000-4000-a000-000000200047', 'image', '/catalogue/c/47', '{480,960,1400}', 1400, 1525, 'image/webp', 'Carbon-Look Steering Wheel for Toyota, LC250 Style', 'Carbon-Look Steering Wheel for Toyota, LC250 Style'),
  ('00000000-0000-4000-a000-000000200048', 'image', '/catalogue/c/48', '{480,960,1200}', 1200, 1600, 'image/webp', 'Carbon-Look Steering Wheel for Toyota, LC300 GR Style', 'Carbon-Look Steering Wheel for Toyota, LC300 GR Style, photo 2'),
  ('00000000-0000-4000-a000-000000200049', 'image', '/catalogue/c/49', '{480,554}', 554, 554, 'image/webp', 'Carbon Fibre Steering Wheel for Toyota, LC300 GR Style', 'Carbon Fibre Steering Wheel for Toyota, LC300 GR Style'),
  ('00000000-0000-4000-a000-000000200050', 'image', '/catalogue/c/50', '{480,960,1393}', 1393, 1600, 'image/webp', 'Carbon-Look Steering Wheel for Volkswagen Polo', 'Carbon-Look Steering Wheel for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200051', 'image', '/catalogue/c/51', '{480,960,1400}', 1400, 1433, 'image/webp', 'Carbon Fibre Steering Wheel for Volkswagen Polo', 'Carbon Fibre Steering Wheel for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200052', 'image', '/catalogue/c/52', '{480,960,1300}', 1300, 1600, 'image/webp', 'Carbon Fibre Steering Wheel with RPM Shift Lights for Volkswagen Polo', 'Carbon Fibre Steering Wheel with RPM Shift Lights for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200053', 'image', '/catalogue/c/53', '{480,960,1080}', 1080, 1080, 'image/webp', 'Carbon Fibre Steering Wheel for Volkswagen Virtus', 'Carbon Fibre Steering Wheel for Volkswagen Virtus, photo 2'),
  ('00000000-0000-4000-a000-000000200054', 'image', '/catalogue/c/54', '{480,960,1400}', 1400, 1342, 'image/webp', 'Carbon Fibre Steering Wheel for Volkswagen Virtus', 'Carbon Fibre Steering Wheel for Volkswagen Virtus'),
  ('00000000-0000-4000-a000-000000200055', 'image', '/catalogue/c/55', '{480,960,1400}', 1400, 1381, 'image/webp', 'Mugen Style Wide Body Kit for Honda Civic 2020', 'Mugen Style Wide Body Kit for Honda Civic 2020'),
  ('00000000-0000-4000-a000-000000200060', 'image', '/catalogue/c/60', '{480,960,1200}', 1200, 1600, 'image/webp', 'LED Style Headlights for Honda Civic 2010', 'LED Style Headlights for Honda Civic 2010'),
  ('00000000-0000-4000-a000-000000200061', 'image', '/catalogue/c/61', '{480,960,1024}', 1024, 717, 'image/webp', 'Mugen RR Style Body Kit for Honda Civic 2010', 'Mugen RR Style Body Kit for Honda Civic 2010, photo 2'),
  ('00000000-0000-4000-a000-000000200062', 'image', '/catalogue/c/62', '{480,960,1024}', 1024, 722, 'image/webp', 'Mugen RR Style Body Kit for Honda Civic 2010', 'Mugen RR Style Body Kit for Honda Civic 2010, photo 3'),
  ('00000000-0000-4000-a000-000000200065', 'image', '/catalogue/c/65', '{480,960,1280}', 1280, 1051, 'image/webp', 'Mugen RR Style Body Kit for Honda Civic 2010', 'Mugen RR Style Body Kit for Honda Civic 2010'),
  ('00000000-0000-4000-a000-000000200066', 'image', '/catalogue/c/66', '{480,960,1400}', 1400, 1294, 'image/webp', 'LED Style Tail Lights for Honda Civic 2010', 'LED Style Tail Lights for Honda Civic 2010'),
  ('00000000-0000-4000-a000-000000200072', 'image', '/catalogue/c/72', '{480,960,1276}', 1276, 1276, 'image/webp', 'C Style Tail Lamps for Suzuki Swift', 'C Style Tail Lamps for Suzuki Swift'),
  ('00000000-0000-4000-a000-000000200073', 'image', '/catalogue/c/73', '{480,960,1400}', 1400, 1399, 'image/webp', 'Batman Style Roof Spoiler for Suzuki Swift', 'Batman Style Roof Spoiler for Suzuki Swift'),
  ('00000000-0000-4000-a000-000000200075', 'image', '/catalogue/c/75', '{480,960,1400}', 1400, 1379, 'image/webp', 'Mercedes Style Tail Lamps for Suzuki Swift', 'Mercedes Style Tail Lamps for Suzuki Swift'),
  ('00000000-0000-4000-a000-000000200079', 'image', '/catalogue/c/79', '{480,960,1000}', 1000, 1500, 'image/webp', 'Carbon Fibre Bonnet for Suzuki Swift', 'Carbon Fibre Bonnet for Suzuki Swift, photo 2'),
  ('00000000-0000-4000-a000-000000200080', 'image', '/catalogue/c/80', '{480,960,1000}', 1000, 1500, 'image/webp', 'Carbon Fibre Bonnet for Suzuki Swift', 'Carbon Fibre Bonnet for Suzuki Swift, photo 3'),
  ('00000000-0000-4000-a000-000000200081', 'image', '/catalogue/c/81', '{480,960,1000}', 1000, 1500, 'image/webp', 'Carbon Fibre Bonnet for Suzuki Swift', 'Carbon Fibre Bonnet for Suzuki Swift, photo 4'),
  ('00000000-0000-4000-a000-000000200082', 'image', '/catalogue/c/82', '{480,960,1000}', 1000, 1500, 'image/webp', 'Carbon Fibre Bonnet for Suzuki Swift', 'Carbon Fibre Bonnet for Suzuki Swift'),
  ('00000000-0000-4000-a000-000000200088', 'image', '/catalogue/c/88', '{480,495}', 495, 619, 'image/webp', 'RS Style Body Kit for Suzuki Swift', 'RS Style Body Kit for Suzuki Swift'),
  ('00000000-0000-4000-a000-000000200089', 'image', '/catalogue/c/89', '{480,960,1400}', 1400, 1400, 'image/webp', 'RS Style Grille for Suzuki Swift', 'RS Style Grille for Suzuki Swift'),
  ('00000000-0000-4000-a000-000000200090', 'image', '/catalogue/c/90', '{480,960,1290}', 1290, 1213, 'image/webp', 'Taiwan Style Headlamps for Suzuki Swift', 'Taiwan Style Headlamps for Suzuki Swift, photo 2'),
  ('00000000-0000-4000-a000-000000200091', 'image', '/catalogue/c/91', '{480,960,1400}', 1400, 1512, 'image/webp', 'Taiwan Style Headlamps for Suzuki Swift', 'Taiwan Style Headlamps for Suzuki Swift'),
  ('00000000-0000-4000-a000-000000200092', 'image', '/catalogue/c/92', '{480,960,1400}', 1400, 1308, 'image/webp', 'Batman Style Mirror Caps for Suzuki Swift', 'Batman Style Mirror Caps for Suzuki Swift'),
  ('00000000-0000-4000-a000-000000200093', 'image', '/catalogue/c/93', '{480,960,1400}', 1400, 1400, 'image/webp', 'Double Monster Spoiler for Suzuki Swift', 'Double Monster Spoiler for Suzuki Swift'),
  ('00000000-0000-4000-a000-000000200094', 'image', '/catalogue/c/94', '{480,960,1040}', 1040, 585, 'image/webp', 'Double Monster Spoiler for Suzuki Swift', 'Double Monster Spoiler for Suzuki Swift, photo 2'),
  ('00000000-0000-4000-a000-000000200095', 'image', '/catalogue/c/95', '{480,960,1200}', 1200, 1600, 'image/webp', 'Akrapovič Dual Exhaust Tip, Carbon Fibre', 'Akrapovič Dual Exhaust Tip, Carbon Fibre, photo 2'),
  ('00000000-0000-4000-a000-000000200096', 'image', '/catalogue/c/96', '{480,960,1400}', 1400, 1160, 'image/webp', 'Akrapovič Dual Exhaust Tips, Carbon Fibre, Left and Right Pair', 'Akrapovič Dual Exhaust Tips, Carbon Fibre, Left and Right Pair'),
  ('00000000-0000-4000-a000-000000200097', 'image', '/catalogue/c/97', '{480,960,1400}', 1400, 1597, 'image/webp', 'Akrapovič Single Exhaust Tip, Coloured Forged Carbon', 'Akrapovič Single Exhaust Tip, Coloured Forged Carbon, photo 2'),
  ('00000000-0000-4000-a000-000000200098', 'image', '/catalogue/c/98', '{480,960,1319}', 1319, 1600, 'image/webp', 'Akrapovič Single Exhaust Tip, Coloured Forged Carbon', 'Akrapovič Single Exhaust Tip, Coloured Forged Carbon, photo 3'),
  ('00000000-0000-4000-a000-000000200099', 'image', '/catalogue/c/99', '{480,960,1391}', 1391, 1600, 'image/webp', 'Akrapovič Single Exhaust Tip, Coloured Forged Carbon', 'Akrapovič Single Exhaust Tip, Coloured Forged Carbon, photo 4'),
  ('00000000-0000-4000-a000-000000200100', 'image', '/catalogue/c/100', '{480,960,1395}', 1395, 1600, 'image/webp', 'Akrapovič Single Exhaust Tip, Coloured Forged Carbon', 'Akrapovič Single Exhaust Tip, Coloured Forged Carbon'),
  ('00000000-0000-4000-a000-000000200101', 'image', '/catalogue/c/101', '{480,960,1400}', 1400, 1600, 'image/webp', 'Akrapovič Single Exhaust Tip, Coloured Forged Carbon', 'Akrapovič Single Exhaust Tip, Coloured Forged Carbon, photo 5'),
  ('00000000-0000-4000-a000-000000200103', 'image', '/catalogue/c/103', '{480,960,1200}', 1200, 1600, 'image/webp', 'Akrapovič Dual Exhaust Tips, Forged Carbon, Left and Right Pair', 'Akrapovič Dual Exhaust Tips, Forged Carbon, Left and Right Pair'),
  ('00000000-0000-4000-a000-000000200104', 'image', '/catalogue/c/104', '{480,960,1200}', 1200, 1600, 'image/webp', 'Akrapovič Dual Exhaust Tip, Carbon Fibre', 'Akrapovič Dual Exhaust Tip, Carbon Fibre'),
  ('00000000-0000-4000-a000-000000200105', 'image', '/catalogue/c/105', '{480,960,1200}', 1200, 1600, 'image/webp', 'Akrapovič Single Exhaust Tip, Carbon Fibre', 'Akrapovič Single Exhaust Tip, Carbon Fibre'),
  ('00000000-0000-4000-a000-000000200107', 'image', '/catalogue/c/107', '{480,960,1290}', 1290, 1600, 'image/webp', 'HKS Dual Exhaust Tip, Burnt Gold and Violet, Round', 'HKS Dual Exhaust Tip, Burnt Gold and Violet, Round'),
  ('00000000-0000-4000-a000-000000200108', 'image', '/catalogue/c/108', '{480,960,1222}', 1222, 1600, 'image/webp', 'HKS Dual Exhaust Tip, Rainbow, Round', 'HKS Dual Exhaust Tip, Rainbow, Round'),
  ('00000000-0000-4000-a000-000000200109', 'image', '/catalogue/c/109', '{480,960,1259}', 1259, 1600, 'image/webp', 'HKS Dual Exhaust Tip, Black Chrome, Round', 'HKS Dual Exhaust Tip, Black Chrome, Round'),
  ('00000000-0000-4000-a000-000000200110', 'image', '/catalogue/c/110', '{480,960,1200}', 1200, 1600, 'image/webp', 'HKS Dual Exhaust Tip, Black Chrome, Squared Oval', 'HKS Dual Exhaust Tip, Black Chrome, Squared Oval'),
  ('00000000-0000-4000-a000-000000200112', 'image', '/catalogue/c/112', '{480,720}', 720, 720, 'image/webp', 'Universal Conical Air Filter Kit with Metal Pipe', 'Universal Conical Air Filter Kit with Metal Pipe'),
  ('00000000-0000-4000-a000-000000200113', 'image', '/catalogue/c/113', '{480,720}', 720, 720, 'image/webp', 'Universal Conical Air Filter Kit with Metal Pipe', 'Universal Conical Air Filter Kit with Metal Pipe, photo 2'),
  ('00000000-0000-4000-a000-000000200114', 'image', '/catalogue/c/114', '{480,960,1400}', 1400, 1399, 'image/webp', 'Flexible Air Intake Pipe', 'Flexible Air Intake Pipe'),
  ('00000000-0000-4000-a000-000000200115', 'image', '/catalogue/c/115', '{480,960,1284}', 1284, 1600, 'image/webp', 'HKS Mushroom Air Filter', 'HKS Mushroom Air Filter'),
  ('00000000-0000-4000-a000-000000200116', 'image', '/catalogue/c/116', '{480,960,1200}', 1200, 1600, 'image/webp', 'K&N Apollo Air Filter Kit', 'K&N Apollo Air Filter Kit, photo 5'),
  ('00000000-0000-4000-a000-000000200117', 'image', '/catalogue/c/117', '{480,853}', 853, 1280, 'image/webp', 'K&N Apollo Air Filter Kit', 'K&N Apollo Air Filter Kit, photo 2'),
  ('00000000-0000-4000-a000-000000200118', 'image', '/catalogue/c/118', '{480,853}', 853, 1280, 'image/webp', 'K&N Apollo Air Filter Kit', 'K&N Apollo Air Filter Kit, photo 3'),
  ('00000000-0000-4000-a000-000000200119', 'image', '/catalogue/c/119', '{480,853}', 853, 1280, 'image/webp', 'K&N Apollo Air Filter Kit', 'K&N Apollo Air Filter Kit, photo 4'),
  ('00000000-0000-4000-a000-000000200120', 'image', '/catalogue/c/120', '{480,960,1382}', 1382, 1600, 'image/webp', 'K&N Apollo Air Filter Kit', 'K&N Apollo Air Filter Kit'),
  ('00000000-0000-4000-a000-000000200121', 'image', '/catalogue/c/121', '{480,960,1200}', 1200, 1600, 'image/webp', 'K&N Apollo Air Filter Kit', 'K&N Apollo Air Filter Kit, photo 6'),
  ('00000000-0000-4000-a000-000000200126', 'image', '/catalogue/c/126', '{480,960,1200}', 1200, 1600, 'image/webp', 'K&N Cone Air Filter', 'K&N Cone Air Filter, photo 2'),
  ('00000000-0000-4000-a000-000000200127', 'image', '/catalogue/c/127', '{480,960,1400}', 1400, 877, 'image/webp', 'Air Intake Kit with Cone Filter', 'Air Intake Kit with Cone Filter, photo 2'),
  ('00000000-0000-4000-a000-000000200128', 'image', '/catalogue/c/128', '{480,960,1400}', 1400, 872, 'image/webp', 'Air Intake Kit with Cone Filter', 'Air Intake Kit with Cone Filter, photo 3'),
  ('00000000-0000-4000-a000-000000200129', 'image', '/catalogue/c/129', '{480,960,1400}', 1400, 972, 'image/webp', 'Air Intake Kit with Cone Filter', 'Air Intake Kit with Cone Filter, photo 4'),
  ('00000000-0000-4000-a000-000000200130', 'image', '/catalogue/c/130', '{480,960,1400}', 1400, 998, 'image/webp', 'Air Intake Kit with Cone Filter', 'Air Intake Kit with Cone Filter, photo 5'),
  ('00000000-0000-4000-a000-000000200133', 'image', '/catalogue/c/133', '{480,960,1200}', 1200, 1600, 'image/webp', 'Carbon Fibre Air Intake Kit', 'Carbon Fibre Air Intake Kit, photo 2'),
  ('00000000-0000-4000-a000-000000200134', 'image', '/catalogue/c/134', '{480,960,1200}', 1200, 1600, 'image/webp', 'Carbon Fibre Air Intake Kit', 'Carbon Fibre Air Intake Kit'),
  ('00000000-0000-4000-a000-000000200135', 'image', '/catalogue/c/135', '{480,960,1200}', 1200, 1600, 'image/webp', 'Carbon Fibre Air Intake Kit', 'Carbon Fibre Air Intake Kit, photo 3'),
  ('00000000-0000-4000-a000-000000200136', 'image', '/catalogue/c/136', '{480,960,1375}', 1375, 1600, 'image/webp', 'Universal Conical Air Filter', 'Universal Conical Air Filter, photo 3'),
  ('00000000-0000-4000-a000-000000200137', 'image', '/catalogue/c/137', '{480,960,1400}', 1400, 1257, 'image/webp', 'Universal Conical Air Filter', 'Universal Conical Air Filter'),
  ('00000000-0000-4000-a000-000000200138', 'image', '/catalogue/c/138', '{480,960,1391}', 1391, 1600, 'image/webp', 'Universal Conical Air Filter', 'Universal Conical Air Filter, photo 2'),
  ('00000000-0000-4000-a000-000000200162', 'image', '/catalogue/c/162', '{480,960,1400}', 1400, 1290, 'image/webp', 'Borla Valvetronic Exhaust, Dual Tip, Black Chrome', 'Borla Valvetronic Exhaust, Dual Tip, Black Chrome'),
  ('00000000-0000-4000-a000-000000200163', 'image', '/catalogue/c/163', '{480,960,1200}', 1200, 1600, 'image/webp', 'Borla Valvetronic Exhaust, Dual Tip, Burnt Blue', 'Borla Valvetronic Exhaust, Dual Tip, Burnt Blue, photo 2'),
  ('00000000-0000-4000-a000-000000200164', 'image', '/catalogue/c/164', '{480,960,1200}', 1200, 1600, 'image/webp', 'Borla Valvetronic Exhaust, Dual Tip, Burnt Blue', 'Borla Valvetronic Exhaust, Dual Tip, Burnt Blue'),
  ('00000000-0000-4000-a000-000000200165', 'image', '/catalogue/c/165', '{480,960,1200}', 1200, 1600, 'image/webp', 'Borla Valvetronic Exhaust, Dual Tip, Chrome', 'Borla Valvetronic Exhaust, Dual Tip, Chrome, photo 2'),
  ('00000000-0000-4000-a000-000000200166', 'image', '/catalogue/c/166', '{480,960,1200}', 1200, 1600, 'image/webp', 'Borla Valvetronic Exhaust, Dual Tip, Chrome', 'Borla Valvetronic Exhaust, Dual Tip, Chrome'),
  ('00000000-0000-4000-a000-000000200167', 'image', '/catalogue/c/167', '{480,960,1200}', 1200, 1600, 'image/webp', 'Borla Valvetronic Exhaust, Single Tip', 'Borla Valvetronic Exhaust, Single Tip, photo 2'),
  ('00000000-0000-4000-a000-000000200168', 'image', '/catalogue/c/168', '{480,960,1200}', 1200, 1600, 'image/webp', 'Borla Valvetronic Exhaust, Single Tip', 'Borla Valvetronic Exhaust, Single Tip'),
  ('00000000-0000-4000-a000-000000200169', 'image', '/catalogue/c/169', '{480,960,1200}', 1200, 1600, 'image/webp', 'Borla Spitfire Exhaust, Dual Tip', 'Borla Spitfire Exhaust, Dual Tip'),
  ('00000000-0000-4000-a000-000000200170', 'image', '/catalogue/c/170', '{480,960,1200}', 1200, 1600, 'image/webp', 'HKS Free Flow Muffler with DB Killer', 'HKS Free Flow Muffler with DB Killer, photo 2'),
  ('00000000-0000-4000-a000-000000200171', 'image', '/catalogue/c/171', '{480,960,1200}', 1200, 1600, 'image/webp', 'HKS Free Flow Muffler with DB Killer', 'HKS Free Flow Muffler with DB Killer, photo 3'),
  ('00000000-0000-4000-a000-000000200172', 'image', '/catalogue/c/172', '{480,960,1400}', 1400, 1400, 'image/webp', 'HKS Free Flow Muffler with DB Killer', 'HKS Free Flow Muffler with DB Killer'),
  ('00000000-0000-4000-a000-000000200173', 'image', '/catalogue/c/173', '{480,960,1400}', 1400, 1236, 'image/webp', 'Remus Valvetronic Exhaust, T Shape Quad Setup', 'Remus Valvetronic Exhaust, T Shape Quad Setup'),
  ('00000000-0000-4000-a000-000000200174', 'image', '/catalogue/c/174', '{480,960,1400}', 1400, 1230, 'image/webp', 'Remus Valvetronic Exhaust, T Shape Quad Setup', 'Remus Valvetronic Exhaust, T Shape Quad Setup, photo 2'),
  ('00000000-0000-4000-a000-000000200175', 'image', '/catalogue/c/175', '{480,960,1400}', 1400, 1236, 'image/webp', 'Remus Valvetronic Exhaust, Dual Tip, Burnt Blue', 'Remus Valvetronic Exhaust, Dual Tip, Burnt Blue'),
  ('00000000-0000-4000-a000-000000200176', 'image', '/catalogue/c/176', '{480,960,1280}', 1280, 1119, 'image/webp', 'Remus Valvetronic Exhaust, Dual Tip, Chrome', 'Remus Valvetronic Exhaust, Dual Tip, Chrome'),
  ('00000000-0000-4000-a000-000000200177', 'image', '/catalogue/c/177', '{480,960,1400}', 1400, 1239, 'image/webp', 'Remus Valvetronic Exhaust, Single Tip', 'Remus Valvetronic Exhaust, Single Tip'),
  ('00000000-0000-4000-a000-000000200178', 'image', '/catalogue/c/178', '{480,960,1400}', 1400, 1399, 'image/webp', 'Remus Valvetronic Exhaust, Single Tip', 'Remus Valvetronic Exhaust, Single Tip, photo 2'),
  ('00000000-0000-4000-a000-000000200180', 'image', '/catalogue/c/180', '{480,960,1400}', 1400, 1079, 'image/webp', 'Remote-Control Exhaust Valve Kit', 'Remote-Control Exhaust Valve Kit, photo 2'),
  ('00000000-0000-4000-a000-000000200187', 'image', '/catalogue/c/187', '{480,960,1200}', 1200, 1600, 'image/webp', '3 Fin Rear Diffuser for Volkswagen Polo', '3 Fin Rear Diffuser for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200189', 'image', '/catalogue/c/189', '{415}', 415, 739, 'image/webp', '5 Fin Rear Diffuser for Volkswagen Polo', '5 Fin Rear Diffuser for Volkswagen Polo, photo 2'),
  ('00000000-0000-4000-a000-000000200190', 'image', '/catalogue/c/190', '{480}', 480, 640, 'image/webp', '5 Fin Rear Diffuser for Volkswagen Polo', '5 Fin Rear Diffuser for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200191', 'image', '/catalogue/c/191', '{480,720}', 720, 851, 'image/webp', '6 Fin Rear Diffuser for Volkswagen Polo', '6 Fin Rear Diffuser for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200192', 'image', '/catalogue/c/192', '{480,960,1400}', 1400, 1399, 'image/webp', '6 Fin Rear Diffuser for Volkswagen Polo', '6 Fin Rear Diffuser for Volkswagen Polo, photo 2'),
  ('00000000-0000-4000-a000-000000200195', 'image', '/catalogue/c/195', '{480,960,1400}', 1400, 1159, 'image/webp', 'Batman Style Mirror Caps for Volkswagen Polo', 'Batman Style Mirror Caps for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200196', 'image', '/catalogue/c/196', '{480,960,1400}', 1400, 1244, 'image/webp', 'Batman Style Roof Spoiler for Volkswagen Polo', 'Batman Style Roof Spoiler for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200198', 'image', '/catalogue/c/198', '{480,495}', 495, 619, 'image/webp', 'Headlight Eyelids for Volkswagen Polo', 'Headlight Eyelids for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200199', 'image', '/catalogue/c/199', '{480,960,1280}', 1280, 960, 'image/webp', 'GTI Style Body Kit for Volkswagen Polo', 'GTI Style Body Kit for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200200', 'image', '/catalogue/c/200', '{480,960,1400}', 1400, 1400, 'image/webp', 'Carbon Fibre Bonnet for Volkswagen Polo', 'Carbon Fibre Bonnet for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200202', 'image', '/catalogue/c/202', '{480,960,1179}', 1179, 1180, 'image/webp', 'Carbon Fibre Bonnet for Volkswagen Polo', 'Carbon Fibre Bonnet for Volkswagen Polo, photo 2'),
  ('00000000-0000-4000-a000-000000200206', 'image', '/catalogue/c/206', '{480,800}', 800, 800, 'image/webp', 'Q2 Style Tail Lamps for Volkswagen Polo', 'Q2 Style Tail Lamps for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200207', 'image', '/catalogue/c/207', '{480,720}', 720, 922, 'image/webp', 'Replacement Logo Set for Volkswagen Polo', 'Replacement Logo Set for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200208', 'image', '/catalogue/c/208', '{480,720}', 720, 929, 'image/webp', 'Replacement Logo Set for Volkswagen Polo', 'Replacement Logo Set for Volkswagen Polo, photo 2'),
  ('00000000-0000-4000-a000-000000200209', 'image', '/catalogue/c/209', '{480,960,1400}', 1400, 1399, 'image/webp', 'Front Splitter for Volkswagen Polo', 'Front Splitter for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200210', 'image', '/catalogue/c/210', '{480,960,1290}', 1290, 1600, 'image/webp', 'Redline Headlamps for Volkswagen Polo', 'Redline Headlamps for Volkswagen Polo, photo 2'),
  ('00000000-0000-4000-a000-000000200211', 'image', '/catalogue/c/211', '{480,960,1400}', 1400, 1292, 'image/webp', 'Redline Headlamps for Volkswagen Polo', 'Redline Headlamps for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200213', 'image', '/catalogue/c/213', '{480,960,1200}', 1200, 1600, 'image/webp', 'Window Louvres for Volkswagen Polo', 'Window Louvres for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200214', 'image', '/catalogue/c/214', '{480,960,1072}', 1072, 1280, 'image/webp', 'WRC Style Body Kit for Volkswagen Polo', 'WRC Style Body Kit for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000200216', 'image', '/catalogue/c/216', '{480,960,1320}', 1320, 1317, 'image/webp', 'Universal 7 Fin Rear Diffuser', 'Universal 7 Fin Rear Diffuser, photo 2'),
  ('00000000-0000-4000-a000-000000200218', 'image', '/catalogue/c/218', '{480,495}', 495, 501, 'image/webp', 'Batman Style Mirror Caps for Virtus and Slavia', 'Batman Style Mirror Caps for Virtus and Slavia, photo 2'),
  ('00000000-0000-4000-a000-000000200219', 'image', '/catalogue/c/219', '{480,960,1400}', 1400, 1463, 'image/webp', 'Batman Style Mirror Caps for Virtus and Slavia', 'Batman Style Mirror Caps for Virtus and Slavia'),
  ('00000000-0000-4000-a000-000000200220', 'image', '/catalogue/c/220', '{480,960,1400}', 1400, 1399, 'image/webp', '4 Fin Rear Diffuser for Volkswagen Virtus', '4 Fin Rear Diffuser for Volkswagen Virtus'),
  ('00000000-0000-4000-a000-000000200223', 'image', '/catalogue/c/223', '{480,960,1400}', 1400, 866, 'image/webp', 'Logo Set for Volkswagen Virtus, Black and Carbon', 'Logo Set for Volkswagen Virtus, Black and Carbon'),
  ('00000000-0000-4000-a000-000000200224', 'image', '/catalogue/c/224', '{480,960,1400}', 1400, 869, 'image/webp', 'Logo Set for Volkswagen Virtus, Full Carbon Pattern', 'Logo Set for Volkswagen Virtus, Full Carbon Pattern'),
  ('00000000-0000-4000-a000-000000200225', 'image', '/catalogue/c/225', '{480,960,1400}', 1400, 1400, 'image/webp', 'M4 Style Lip Spoiler for Volkswagen Virtus', 'M4 Style Lip Spoiler for Volkswagen Virtus'),
  ('00000000-0000-4000-a000-000000200226', 'image', '/catalogue/c/226', '{480,960,1400}', 1400, 1400, 'image/webp', 'Roof Spoiler for Volkswagen Virtus', 'Roof Spoiler for Volkswagen Virtus'),
  ('00000000-0000-4000-a000-000000200227', 'image', '/catalogue/c/227', '{480,960,1080}', 1080, 1068, 'image/webp', 'Front Splitter for Volkswagen Virtus', 'Front Splitter for Volkswagen Virtus'),
  ('00000000-0000-4000-a000-000000200228', 'image', '/catalogue/c/228', '{480,960,1080}', 1080, 1073, 'image/webp', 'Side Skirts for Volkswagen Virtus', 'Side Skirts for Volkswagen Virtus, photo 2'),
  ('00000000-0000-4000-a000-000000200229', 'image', '/catalogue/c/229', '{480,960,1400}', 1400, 714, 'image/webp', 'Front Splitter for Volkswagen Virtus', 'Front Splitter for Volkswagen Virtus, photo 2'),
  ('00000000-0000-4000-a000-000000200230', 'image', '/catalogue/c/230', '{480,712}', 712, 1266, 'image/webp', 'Side Skirts for Volkswagen Virtus', 'Side Skirts for Volkswagen Virtus'),
  ('00000000-0000-4000-a000-000000200231', 'image', '/catalogue/c/231', '{480,960}', 960, 1280, 'image/webp', 'GT Steering Badge for Volkswagen Virtus', 'GT Steering Badge for Volkswagen Virtus'),
  ('00000000-0000-4000-a000-000000200232', 'image', '/catalogue/c/232', '{480,960,1400}', 1400, 1247, 'image/webp', 'GT Steering Badge for Volkswagen Virtus', 'GT Steering Badge for Volkswagen Virtus, photo 2'),
  ('00000000-0000-4000-a000-000000200233', 'image', '/catalogue/c/233', '{480,712}', 712, 1266, 'image/webp', 'Window Louvres for Volkswagen Virtus', 'Window Louvres for Volkswagen Virtus, photo 2'),
  ('00000000-0000-4000-a000-000000200234', 'image', '/catalogue/c/234', '{480,960,1200}', 1200, 1600, 'image/webp', 'Window Louvres for Volkswagen Virtus', 'Window Louvres for Volkswagen Virtus, photo 3'),
  ('00000000-0000-4000-a000-000000200235', 'image', '/catalogue/c/235', '{480,960,1200}', 1200, 1600, 'image/webp', 'Window Louvres for Volkswagen Virtus', 'Window Louvres for Volkswagen Virtus'),
  ('00000000-0000-4000-a000-000000200237', 'image', '/catalogue/c/237', '{480,960,1400}', 1400, 1400, 'image/webp', 'Fog Lamp Covers for Volkswagen Virtus', 'Fog Lamp Covers for Volkswagen Virtus'),
  ('00000000-0000-4000-a000-000000201059', 'image', '/catalogue/c/1059', '{480,960,1290}', 1290, 791, 'image/webp', 'LED Style Headlights for Honda Civic 2010', 'LED Style Headlights for Honda Civic 2010, photo 2'),
  ('00000000-0000-4000-a000-000000201076', 'image', '/catalogue/c/1076', '{480}', 480, 848, 'image/webp', 'Mercedes Style Tail Lamps for Suzuki Swift', 'Mercedes Style Tail Lamps for Suzuki Swift, photo 2'),
  ('00000000-0000-4000-a000-000000201084', 'image', '/catalogue/c/1084', '{480,900}', 900, 1600, 'image/webp', 'RS Style Body Kit for Suzuki Swift', 'RS Style Body Kit for Suzuki Swift, photo 2'),
  ('00000000-0000-4000-a000-000000201212', 'image', '/catalogue/c/1212', '{480,720}', 720, 1280, 'image/webp', 'Silverline Headlamps for Volkswagen Polo', 'Silverline Headlamps for Volkswagen Polo'),
  ('00000000-0000-4000-a000-000000201221', 'image', '/catalogue/c/1221', '{480,960,1400}', 1400, 698, 'image/webp', 'Ducktail Spoiler for Virtus and Slavia', 'Ducktail Spoiler for Virtus and Slavia'),
  ('00000000-0000-4000-a000-000000202059', 'image', '/catalogue/c/2059', '{480,960,1290}', 1290, 782, 'image/webp', 'LED Style Tail Lights for Honda Civic 2010', 'LED Style Tail Lights for Honda Civic 2010, photo 2')
on conflict (id) do nothing;

insert into public.media (id, kind, path, width, height, size_bytes, mime, poster_path, title, alt) values
  ('00000000-0000-4000-a000-000000205001', 'video', '/video/cutout-kit-sound.mp4', 480, 848, 1504650, 'video/mp4', '/video/cutout-kit-sound.webp', 'Exhaust cutout kit sound', 'Exhaust cutout kit sound'),
  ('00000000-0000-4000-a000-000000205002', 'video', '/video/cutout-kit-working.mp4', 540, 960, 1769597, 'video/mp4', '/video/cutout-kit-working.webp', 'Exhaust valve opening and closing', 'Exhaust valve opening and closing'),
  ('00000000-0000-4000-a000-000000205003', 'video', '/video/valvetronic-working.mp4', 540, 960, 875669, 'video/mp4', '/video/valvetronic-working.webp', 'Valvetronic exhaust valve working', 'Valvetronic exhaust valve working'),
  ('00000000-0000-4000-a000-000000205004', 'video', '/video/swift-tail-lamp.mp4', 480, 848, 918675, 'video/mp4', '/video/swift-tail-lamp.webp', 'Swift tail lamp light pattern', 'Swift tail lamp light pattern'),
  ('00000000-0000-4000-a000-000000205005', 'video', '/video/polo-silverline-headlamp.mp4', 540, 960, 387904, 'video/mp4', '/video/polo-silverline-headlamp.webp', 'Polo silverline headlamp lit', 'Polo silverline headlamp lit'),
  ('00000000-0000-4000-a000-000000205006', 'video', '/video/swift-double-spoiler.mp4', 464, 832, 627910, 'video/mp4', '/video/swift-double-spoiler.webp', 'Double monster spoiler close up', 'Double monster spoiler close up'),
  ('00000000-0000-4000-a000-000000205007', 'video', '/video/polo-exhaust-sound.mp4', 540, 960, 1356462, 'video/mp4', '/video/polo-exhaust-sound.webp', 'Valvetronic exhaust on a Volkswagen Polo', 'Valvetronic exhaust on a Volkswagen Polo')
on conflict (id) do nothing;

insert into public.products (name, sku, slug, category_id, short_description, description, material, colour, package_contents, installation_info, road_use_note, is_universal, status, published_at)
select v.name, v.sku, v.slug, c.id, v.short, v.description, v.material, v.colour, v.pack, v.install, v.road, v.uni, 'published', now() - v.n * interval '1 minute' from (values
  ('Universal Side Skirts, 240 cm, Black and Red', 'EAC-01015', 'universal-side-skirts-240cm-black-red', 'side-skirts', 'Gloss black universal side skirt set with red accents, listed as the 240 cm size.', 'Adds a lower, sharper line along both sides of the car.

- Four sections, as shown in the photo
- Red accent along the lower edge
- Shown fitted on a hatchback and a sedan', 'ABS', 'Gloss black with red accents', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', true, 15),
  ('Universal Side Skirts, Gloss Black', 'EAC-01016', 'universal-side-skirts-gloss-black', 'side-skirts', 'Universal gloss black ABS side skirt extensions, available in 120 cm and 75 cm.', 'A clean way to finish the sides of the car, with a raised fin at the rear end of each skirt.

- Sold in two lengths
- Gloss black finish', 'ABS', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', true, 16),
  ('Gloss Black Splitter Set of 5', 'EAC-01017', 'gloss-black-splitter-set-of-5', 'splitters', 'Five-piece gloss black ABS set with a three-section front splitter and two side skirts.', 'Matching parts for the front and sides, so the whole car follows one line.

- Three front splitter sections
- Two side skirt extensions
- Shown fitted on a Suzuki Swift', 'ABS', 'Gloss black', '- 3 front splitter sections
- 2 side skirt extensions', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', true, 17),
  ('Gloss Black Splitter Set of 5 with Red Edge', 'EAC-01018', 'gloss-black-splitter-set-red-edge', 'splitters', 'Five-piece gloss black splitter and side skirt set finished with red edge taping.', 'The gloss black set with a fine red outline on every piece.

- Three front splitter sections
- Two side skirt extensions
- Red edge taping', 'ABS', 'Gloss black with red edge', '- 3 front splitter sections
- 2 side skirt extensions', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', true, 18),
  ('Carbon-Look Splitter Set of 5', 'EAC-01019', 'carbon-finish-splitter-set-of-5', 'splitters', 'Five-piece ABS splitter and side skirt set with a dipped carbon-look finish.', 'A carbon-style pattern on tough ABS parts for the front and sides.

- Three front splitter sections
- Two side skirt extensions
- Carbon-look pattern, not real carbon fibre', 'ABS', 'Carbon-look', '- 3 front splitter sections
- 2 side skirt extensions', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', true, 19),
  ('Front Rocket Splitter, Gloss Black', 'EAC-01020', 'front-rocket-splitter-gloss-black', 'splitters', 'Universal gloss black front splitter with a wide, multi-section design and raised corners.', 'A deeper front splitter for a lower, wider look.

- Raised corner fins
- Ribbed centre section
- Shown fitted on a compact SUV', 'ABS', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', true, 20),
  ('Fish Cut Rear Bumper Skirts, Pair', 'EAC-01021', 'fish-cut-rear-bumper-skirts', 'car-bumpers', 'Pair of universal gloss black rear bumper skirts with a stepped fish cut shape.', 'Adds shape to the lower corners of the rear bumper.

- Left and right pieces
- Pre-drilled holes, as shown', 'ABS', 'Gloss black', '- 1 left skirt
- 1 right skirt', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', true, 21),
  ('Rear Bumper Canards, Pair', 'EAC-01022', 'universal-rear-bumper-canards', 'car-bumpers', 'Pair of universal gloss black canards for the rear bumper corners.', 'Slim vertical canards that sharpen the rear corners of the car.

- Left and right pieces
- Pre-drilled holes, as shown', 'ABS', 'Gloss black', '- 1 left canard
- 1 right canard', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', true, 22),
  ('Universal 6 Fin Rear Diffuser, Small', 'EAC-01023', 'universal-6-fin-diffuser-small', 'rear-diffusers', 'Compact universal rear diffuser with six fins in gloss black.', 'A smaller diffuser for a sporty finish under the rear bumper.', 'ABS', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', true, 23),
  ('Universal 7 Fin Rear Diffuser', 'EAC-01024', 'universal-7-fin-diffuser', 'rear-diffusers', 'Wide universal rear diffuser with seven fins and a honeycomb-pattern edge.', 'Seven raised fins give the rear bumper a motorsport look.

- Honeycomb-pattern strip
- Shown fitted on a Volkswagen Virtus', 'ABS', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', true, 24),
  ('Sedan GT Wing Spoiler', 'EAC-01025', 'sedan-gt-wing-spoiler', 'spoilers', 'Raised GT wing boot spoiler for sedans in gloss black ABS.', 'A raised wing with sculpted end plates for sedan boots.', 'ABS', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 25),
  ('Hatchback Roof Spoiler for Baleno and Fronx', 'EAC-01026', 'hatchback-spoiler-baleno-fronx', 'spoilers', 'Gloss black roof spoiler for the Baleno and Fronx, also listed as a universal hatchback fit.', 'A bold roof spoiler with a stepped centre and large end plates.

- Shown fitted on a Baleno', 'ABS', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', true, 26),
  ('Batman Style Roof Spoiler for Suzuki Swift', 'EAC-01027', 'batman-spoiler-suzuki-swift', 'spoilers', 'Gloss black Batman style roof spoiler for the 2018 to 2023 Suzuki Swift.', 'A smooth, stepped roof spoiler that follows the line of the tailgate.', 'ABS', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 27),
  ('Batman Style Roof Spoiler for Volkswagen Polo', 'EAC-01028', 'batman-spoiler-volkswagen-polo', 'spoilers', 'Gloss black Batman style roof spoiler made for the Volkswagen Polo.', 'A smooth, stepped roof spoiler that follows the line of the tailgate.', 'ABS', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 28),
  ('Mammoth Big Wing Spoiler', 'EAC-01029', 'mammoth-big-wing-spoiler', 'spoilers', 'Large boot-mounted wing in ABS and aluminium for a full track-inspired look.', 'The biggest statement you can add to a sedan boot.

- Wide blade with large end plates
- Raised mounting stands', 'ABS and aluminium', 'Black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 29),
  ('Double Monster Spoiler for Suzuki Swift', 'EAC-01030', 'swift-double-monster-spoiler', 'spoilers', 'Two-level gloss black roof spoiler for the Suzuki Swift.', 'Two stacked blades give the Swift a rally-inspired rear.

- Listed for 2018 to 2023 and 2025 models', 'ABS', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 30),
  ('Universal Sleek Hatchback Spoiler', 'EAC-01031', 'universal-hatchback-sleek-spoiler', 'spoilers', 'Slim gloss black roof spoiler for hatchbacks.', 'A subtle curved blade on two mounting feet.', 'ABS', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', true, 31),
  ('V Cut Sedan Spoiler', 'EAC-01032', 'v-cut-sedan-spoiler', 'spoilers', 'Gloss black sedan boot spoiler with a V-shaped centre and raised ends.', 'A wide boot spoiler with a distinctive V cut in the middle.

- Shown fitted on a sedan at night', 'ABS', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 32),
  ('Carbon Fibre Steering Wheel for Ford Endeavour', 'EAC-01033', 'ford-endeavour-carbon-fibre-steering-wheel', 'steering-wheels', 'Flat-bottom carbon fibre steering wheel for the Ford Endeavour with perforated grips and a red centre stripe.', 'A sportier wheel for a big SUV.

- Flat-bottom shape
- Red stripe at the top
- Shown fitted in the car', 'Carbon fibre', 'Black with red centre stripe', '', 'The steering wheel is a safety-critical part. It must be fitted by a qualified professional who is trained to work with airbags.

Please confirm with our team whether the airbag, buttons and wiring are included, and whether they suit your car.', '', false, 33),
  ('Carbon Fibre Steering Wheel for Mahindra Thar', 'EAC-01034', 'mahindra-thar-carbon-fibre-steering-wheel', 'steering-wheels', 'Flat-bottom carbon fibre steering wheel for the Mahindra Thar with perforated grips and a red centre stripe.', 'Carbon fibre at the top and lower spoke, with grippy perforated sides.

- Flat-bottom shape
- Red stripe at the top', 'Carbon fibre', 'Black with red centre stripe', '', 'The steering wheel is a safety-critical part. It must be fitted by a qualified professional who is trained to work with airbags.

Please confirm with our team whether the airbag, buttons and wiring are included, and whether they suit your car.', '', false, 34),
  ('Carbon-Look Steering Wheel for Suzuki Swift', 'EAC-01035', 'suzuki-swift-carbon-look-steering-wheel', 'steering-wheels', 'Flat-bottom steering wheel with a carbon-look finish for the 2018 to 2023 Suzuki Swift.', 'The carbon style at a simpler specification.

- Carbon-look finish, not real carbon fibre
- Perforated grips with red stitching
- Listed for Suzuki models from 2018', '', 'Carbon-look with red centre stripe', '', 'The steering wheel is a safety-critical part. It must be fitted by a qualified professional who is trained to work with airbags.

Please confirm with our team whether the airbag, buttons and wiring are included, and whether they suit your car.', '', false, 35),
  ('Carbon Fibre Steering Wheel with RPM Shift Lights for Suzuki Swift', 'EAC-01036', 'suzuki-swift-carbon-fibre-steering-wheel-rpm', 'steering-wheels', 'Carbon fibre steering wheel with built-in RPM shift lights and a small display for the 2018 to 2023 Suzuki Swift.', 'Shift lights across the top of the wheel bring a race car feel to the cabin.

- RPM shift lights
- Small display at the top
- Flat-bottom shape
- Listed for Suzuki models from 2018', 'Carbon fibre', 'Gloss carbon with perforated black grips', '', 'The steering wheel is a safety-critical part. It must be fitted by a qualified professional who is trained to work with airbags.

Please confirm with our team whether the airbag, buttons and wiring are included, and whether they suit your car.', '', false, 36),
  ('Carbon Fibre Steering Wheel for Suzuki Swift', 'EAC-01037', 'suzuki-swift-carbon-fibre-steering-wheel', 'steering-wheels', 'Flat-bottom carbon fibre steering wheel for the 2018 to 2023 Suzuki Swift, without shift lights.', 'Real carbon fibre with perforated grips.

- Flat-bottom shape
- Red stripe at the top
- Listed for Suzuki models from 2018', 'Carbon fibre', 'Black with red centre stripe', '', 'The steering wheel is a safety-critical part. It must be fitted by a qualified professional who is trained to work with airbags.

Please confirm with our team whether the airbag, buttons and wiring are included, and whether they suit your car.', '', false, 37),
  ('Carbon-Look Steering Wheel for Toyota, LC300 GR Style', 'EAC-01038', 'toyota-gr-lc300-carbon-look-steering-wheel', 'steering-wheels', 'LC300 GR style steering wheel for Toyota cars with a carbon-look finish.', 'The look of the latest Land Cruiser for your cabin.

- Carbon-look finish, not real carbon fibre
- GR badge on the lower spoke
- Also shown in a version with paddle shifters', '', 'Carbon-look with red centre stripe', '', 'The steering wheel is a safety-critical part. It must be fitted by a qualified professional who is trained to work with airbags.

Please confirm with our team whether the airbag, buttons and wiring are included, and whether they suit your car.', '', false, 38),
  ('Carbon-Look Steering Wheel for Toyota, LC250 Style', 'EAC-01039', 'toyota-lc250-carbon-look-steering-wheel', 'steering-wheels', 'LC250 style steering wheel for Toyota cars with a square centre and carbon-look finish.', 'A modern, squared-off Toyota design.

- Carbon-look finish, not real carbon fibre
- Toyota lettering on the centre', '', 'Carbon-look with red centre stripe', '', 'The steering wheel is a safety-critical part. It must be fitted by a qualified professional who is trained to work with airbags.

Please confirm with our team whether the airbag, buttons and wiring are included, and whether they suit your car.', '', false, 39),
  ('Carbon Fibre Steering Wheel for Toyota, LC300 GR Style', 'EAC-01040', 'toyota-gr-lc300-carbon-fibre-steering-wheel', 'steering-wheels', 'LC300 GR style steering wheel for Toyota cars in real carbon fibre.', 'Real carbon fibre at the top and bottom, with perforated grips.

- GR badge on the lower spoke', 'Carbon fibre', 'Gloss carbon with red centre stripe', '', 'The steering wheel is a safety-critical part. It must be fitted by a qualified professional who is trained to work with airbags.

Please confirm with our team whether the airbag, buttons and wiring are included, and whether they suit your car.', '', false, 40),
  ('Carbon-Look Steering Wheel for Volkswagen Polo', 'EAC-01041', 'volkswagen-polo-carbon-look-steering-wheel', 'steering-wheels', 'Flat-bottom steering wheel with a carbon-look finish for the Volkswagen Polo.', 'The carbon style at a simpler specification.

- Carbon-look finish, not real carbon fibre
- Red stitching and centre stripe', '', 'Carbon-look with red centre stripe', '', 'The steering wheel is a safety-critical part. It must be fitted by a qualified professional who is trained to work with airbags.

Please confirm with our team whether the airbag, buttons and wiring are included, and whether they suit your car.', '', false, 41),
  ('Carbon Fibre Steering Wheel for Volkswagen Polo', 'EAC-01042', 'volkswagen-polo-carbon-fibre-steering-wheel', 'steering-wheels', 'Flat-bottom carbon fibre steering wheel for the Volkswagen Polo with perforated grips.', 'Real carbon fibre at the top and bottom.

- Red stitching and centre stripe', 'Carbon fibre', 'Gloss carbon with red centre stripe', '', 'The steering wheel is a safety-critical part. It must be fitted by a qualified professional who is trained to work with airbags.

Please confirm with our team whether the airbag, buttons and wiring are included, and whether they suit your car.', '', false, 42),
  ('Carbon Fibre Steering Wheel with RPM Shift Lights for Volkswagen Polo', 'EAC-01043', 'volkswagen-polo-carbon-fibre-steering-wheel-rpm', 'steering-wheels', 'Carbon fibre steering wheel with built-in RPM shift lights for the Volkswagen Polo.', 'Green, amber and red shift lights run across the top of the wheel.

- Small display at the top
- Flat-bottom shape', 'Carbon fibre', 'Gloss carbon with perforated black grips', '', 'The steering wheel is a safety-critical part. It must be fitted by a qualified professional who is trained to work with airbags.

Please confirm with our team whether the airbag, buttons and wiring are included, and whether they suit your car.', '', false, 43),
  ('Carbon Fibre Steering Wheel for Volkswagen Virtus', 'EAC-01044', 'volkswagen-virtus-carbon-fibre-steering-wheel', 'steering-wheels', 'Flat-bottom carbon fibre steering wheel for the Volkswagen Virtus with a red centre stripe.', 'Real carbon fibre at the top and bottom, shown fitted and boxed.

- Perforated grips with red stitching', 'Carbon fibre', 'Gloss carbon with red centre stripe', '', 'The steering wheel is a safety-critical part. It must be fitted by a qualified professional who is trained to work with airbags.

Please confirm with our team whether the airbag, buttons and wiring are included, and whether they suit your car.', '', false, 44),
  ('Mugen Style Wide Body Kit for Honda Civic 2020', 'EAC-01045', 'honda-civic-2020-mugen-wide-body-kit', 'full-car-body-kits', 'Complete wide body conversion kit for the 2020 Honda Civic, from bumpers and wings to skirts and arches.', 'A full wide body transformation in one kit. The photo shows every part laid out.', '', 'Unpainted black', '- Front and rear bumper parts
- Front wings
- Wheel-arch extensions
- Side skirts
- Grille and lower trims', 'Painting and professional fitting are needed. Ask our team to confirm the exact parts included for your car.', '', false, 45),
  ('Mugen RR Style Body Kit for Honda Civic 2010', 'EAC-01046', 'honda-civic-mugen-rr-body-kit', 'full-car-body-kits', 'Mugen RR style body kit for the 2010 Honda Civic with bumpers, side skirts and mesh inserts.', 'One of the most loved Civic looks, shown as parts and fitted on a car.', '', 'Unpainted black', '- Front bumper
- Rear bumper
- Side skirts
- Mesh inserts
- Fixings and trims shown', 'Painting and professional fitting are needed. Ask our team to confirm the exact parts included for your car.', '', false, 46),
  ('LED Style Headlights for Honda Civic 2010', 'EAC-01047', 'honda-civic-2010-headlights', 'headlights-and-tail-lights', 'Black-housing headlights with a light strip design for the 2010 Honda Civic.', 'A modern face for the eighth-generation Civic.

- Imported
- Shown fitted on a car', '', 'Black housing', '', 'Ask our team to confirm the connector and fit for your car. Electrical fitting by a professional is recommended.', 'Lamp colour, brightness and alignment must comply with the rules that apply to your vehicle.', false, 47),
  ('LED Style Tail Lights for Honda Civic 2010', 'EAC-01048', 'honda-civic-2010-tail-lights', 'headlights-and-tail-lights', 'Smoked tail lights with a red light strip for the 2010 Honda Civic.', 'A modern light signature for the rear of the Civic.

- Imported
- Shown fitted on a car', '', 'Smoked', '', 'Ask our team to confirm the connector and fit for your car. Electrical fitting by a professional is recommended.', 'Lamp colour, brightness and alignment must comply with the rules that apply to your vehicle.', false, 48),
  ('C Style Tail Lamps for Suzuki Swift', 'EAC-01049', 'suzuki-swift-c-style-tail-lamps', 'headlights-and-tail-lights', 'Smoked tail lamps with a C-shaped light design for the 2018 to 2023 Suzuki Swift.', 'A darker, more modern rear light for the Swift.', '', 'Smoked', '- Left and right lamps', 'Ask our team to confirm the connector and fit for your car. Electrical fitting by a professional is recommended.', 'Lamp colour, brightness and alignment must comply with the rules that apply to your vehicle.', false, 49),
  ('Mercedes Style Tail Lamps for Suzuki Swift', 'EAC-01050', 'suzuki-swift-mercedes-style-tail-lamps', 'headlights-and-tail-lights', 'Smoked tail lamps with three curved light lines for the 2018 to 2023 Suzuki Swift.', 'Watch the video to see the light pattern in action.

- Three curved red light lines
- Smoked lens', '', 'Smoked', '- Left and right lamps', 'Ask our team to confirm the connector and fit for your car. Electrical fitting by a professional is recommended.', 'Lamp colour, brightness and alignment must comply with the rules that apply to your vehicle.', false, 50),
  ('Carbon Fibre Bonnet for Suzuki Swift', 'EAC-01051', 'suzuki-swift-carbon-fibre-bonnet', 'bonnets', 'Vented carbon fibre bonnet for the 2018 to 2023 Suzuki Swift.', 'A visible carbon weave with a sculpted centre scoop and side vents.

- Shown fitted on a white Swift', 'Carbon fibre', 'Gloss carbon', '', 'Must be fitted and aligned by a professional, with the bonnet latch checked before driving. Ask our team to confirm the fit for your car.', '', false, 51),
  ('RS Style Body Kit for Suzuki Swift', 'EAC-01052', 'suzuki-swift-rs-body-kit', 'full-car-body-kits', 'RS style body kit for the 2018 to 2023 Suzuki Swift with bumpers, grille and trims.', 'Gives the Swift a sportier front and rear. Photos show the parts and the rear fitted on a car.', '', 'Unpainted black', '- Front bumper
- Rear bumper
- Grille
- Trims shown', 'Painting and professional fitting are needed. Ask our team to confirm the exact parts included for your car.', '', false, 52),
  ('RS Style Grille for Suzuki Swift', 'EAC-01053', 'suzuki-swift-rs-grille', 'exterior-trims', 'Gloss black honeycomb grille for the 2018 to 2023 Suzuki Swift.', 'A deep honeycomb mesh for a cleaner, sportier front.', '', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 53),
  ('Taiwan Style Headlamps for Suzuki Swift', 'EAC-01054', 'suzuki-swift-taiwan-headlamps', 'headlights-and-tail-lights', 'Black-housing headlamps with an LED style light outline for the 2018 to 2023 Suzuki Swift.', 'A bright outline and dark housing change the whole face of the Swift.

- Imported
- Shown fitted on a purple Swift', '', 'Black housing', '', 'Ask our team to confirm the connector and fit for your car. Electrical fitting by a professional is recommended.', 'Lamp colour, brightness and alignment must comply with the rules that apply to your vehicle.', false, 54),
  ('Batman Style Mirror Caps for Suzuki Swift', 'EAC-01055', 'suzuki-swift-batman-mirror-caps', 'exterior-trims', 'Pair of gloss black Batman style mirror caps for the Suzuki Swift.', 'Pointed inner edges give the mirrors a sharper shape.

- Listed for 2018 to 2023 and 2025 models', '', 'Gloss black', '- 1 left cap
- 1 right cap', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 55),
  ('Akrapovič Dual Exhaust Tip, Carbon Fibre', 'EAC-01056', 'akrapovic-dual-exhaust-tip-carbon-fibre', 'dual-tip-exhausts', 'Dual exhaust tip with carbon fibre sleeves, a polished Y-pipe and Akrapovič branding.', 'Two carbon fibre sleeves on a bright polished pipe.

- Twin round outlets', 'Carbon fibre sleeves', 'Gloss carbon with polished pipe', '', 'Tell our team your exhaust pipe''s outer diameter so we can confirm the fit.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 56),
  ('Akrapovič Dual Exhaust Tips, Carbon Fibre, Left and Right Pair', 'EAC-01057', 'akrapovic-dual-exhaust-tips-carbon-pair', 'dual-tip-exhausts', 'Left and right pair of dual exhaust tips with carbon fibre sleeves and Akrapovič branding.', 'Four outlets in total, for cars with an exhaust on both sides.

- Matte black pipework', 'Carbon fibre sleeves', 'Gloss carbon with black pipe', '- 1 left dual tip
- 1 right dual tip', 'Tell our team your exhaust pipe''s outer diameter so we can confirm the fit.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 57),
  ('Akrapovič Dual Exhaust Tips, Forged Carbon, Left and Right Pair', 'EAC-01058', 'akrapovic-dual-exhaust-tips-forged-carbon-pair', 'dual-tip-exhausts', 'Left and right pair of dual exhaust tips with forged carbon sleeves and Akrapovič branding.', 'Four outlets with a marbled forged carbon pattern, so every piece looks slightly different.', 'Forged carbon sleeves', 'Forged carbon with black pipe', '- 1 left dual tip
- 1 right dual tip', 'Tell our team your exhaust pipe''s outer diameter so we can confirm the fit.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 58),
  ('Akrapovič Single Exhaust Tip, Coloured Forged Carbon', 'EAC-01059', 'akrapovic-single-exhaust-tip-coloured-forged-carbon', 'single-tip-exhausts', 'Single exhaust tip with a coloured forged carbon sleeve, in five colours.', 'Coloured flakes run through the forged carbon, so no two look the same.

- Choose dark blue, sky blue, green, pink or red', 'Forged carbon sleeve', 'Dark blue, sky blue, green, pink or red', '', 'Tell our team your exhaust pipe''s outer diameter so we can confirm the fit.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 59),
  ('Akrapovič Single Exhaust Tip, Carbon Fibre', 'EAC-01060', 'akrapovic-single-exhaust-tip-carbon-fibre', 'single-tip-exhausts', 'Single exhaust tip with a carbon fibre sleeve and Akrapovič branding, shown in gloss and matte.', 'A simple carbon upgrade for cars with one exhaust outlet.', 'Carbon fibre sleeve', 'Gloss or matte carbon', '', 'Tell our team your exhaust pipe''s outer diameter so we can confirm the fit.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 60),
  ('HKS Dual Exhaust Tip, Burnt Gold and Violet, Round', 'EAC-01061', 'hks-dual-exhaust-tip-burnt-gold', 'dual-tip-exhausts', 'Dual round exhaust tip with a gold to violet burnt finish and HKS branding.', 'Warm gold tones fade to violet at the outlets.

- Bolt-on fitting', '', 'Burnt gold and violet', '', 'Tell our team your exhaust pipe''s outer diameter so we can confirm the fit.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 61),
  ('HKS Dual Exhaust Tip, Rainbow, Round', 'EAC-01062', 'hks-dual-exhaust-tip-rainbow', 'dual-tip-exhausts', 'Dual round exhaust tip with a full rainbow burnt finish and HKS branding.', 'Violet, blue, green and gold across the whole tip.

- Bolt-on fitting', '', 'Rainbow burnt finish', '', 'Tell our team your exhaust pipe''s outer diameter so we can confirm the fit.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 62),
  ('HKS Dual Exhaust Tip, Black Chrome, Round', 'EAC-01063', 'hks-dual-exhaust-tip-black-chrome-round', 'dual-tip-exhausts', 'Dual round exhaust tip in dark polished chrome with HKS branding.', 'A darker, understated finish.

- Bolt-on fitting', '', 'Black chrome', '', 'Tell our team your exhaust pipe''s outer diameter so we can confirm the fit.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 63),
  ('HKS Dual Exhaust Tip, Black Chrome, Squared Oval', 'EAC-01064', 'hks-dual-exhaust-tip-black-chrome-square', 'dual-tip-exhausts', 'Dual exhaust tip with squared-oval outlets in black chrome and HKS branding.', 'Wide outlets with a dark mirror finish.

- Bolt-on fitting', '', 'Black chrome', '', 'Tell our team your exhaust pipe''s outer diameter so we can confirm the fit.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 64),
  ('Universal Conical Air Filter Kit with Metal Pipe', 'EAC-01065', 'universal-conical-air-filter-kit-metal-pipe', 'air-filters', 'Red conical air filter with a metal intake pipe, coupler, clamps and hose.', 'A complete intake kit, shown fitted in several engine bays.

- Measurements are from the supplied size chart', '', 'Red', '- Conical air filter
- Metal intake pipe
- Silicone coupler
- Clamps
- Hose
- Bracket', 'Share your car model and intake pipe size with our team to confirm the fit.', '', true, 65),
  ('Flexible Air Intake Pipe', 'EAC-01066', 'flexible-air-intake-pipe', 'air-filters', 'Flexible black air intake pipe with metal ends and brackets, shown extended and compressed.', 'Bends and extends to suit different engine bays.', '', 'Black with silver ends', '', 'Share your car model and intake pipe size with our team to confirm the fit.', '', false, 66),
  ('HKS Mushroom Air Filter', 'EAC-01067', 'hks-mushroom-air-filter', 'air-filters', 'Green mushroom-style air filter with HKS Super Power Flow packaging.', 'The classic honeycomb-top filter known from tuned cars.', '', 'Green', '', 'Share your car model and intake pipe size with our team to confirm the fit.', '', false, 67),
  ('K&N Apollo Air Filter Kit', 'EAC-01068', 'kn-apollo-air-filter', 'air-filters', 'Enclosed cone air filter with flexible hose and K&N branding, in four colours.', 'A closed housing with a flexible hose to feed air to the filter.

- Choose black, silver, blue or red', '', 'Black, silver, blue or red', '- Filter housing
- Flexible hose
- Rubber coupler
- Hose fittings', 'Share your car model and intake pipe size with our team to confirm the fit.', '', false, 68),
  ('Carbon Fibre Air Intake Kit', 'EAC-01069', 'carbon-fibre-air-intake-kit', 'air-filters', 'Enclosed carbon fibre air intake with hose, couplers and clamps.', 'A visible carbon weave housing that looks as good as it fits.

- Shown fitted in an engine bay', 'Carbon fibre housing', 'Gloss carbon', '- Carbon fibre housing
- Flexible hose
- Rubber couplers
- Clamps
- Bracket', 'Share your car model and intake pipe size with our team to confirm the fit.', '', false, 69),
  ('Universal Conical Air Filter', 'EAC-01070', 'universal-conical-air-filter', 'air-filters', 'Universal conical air filter with a chrome ring, in red or blue.', 'A simple cone filter with a clamp-on neck.

- Choose red or blue', '', 'Red or blue with chrome ring', '', 'Share your car model and intake pipe size with our team to confirm the fit.', '', true, 70),
  ('Borla Valvetronic Exhaust, Dual Tip, Black Chrome', 'EAC-01071', 'borla-valvetronic-exhaust-dual-black-chrome', 'valvetronic-exhaust-systems', 'Remote-controlled valvetronic muffler with twin black chrome tips and Borla branding.', 'Open the valve for a fuller sound or close it for quieter driving.', '', 'Polished muffler, black chrome tips', '- Muffler with valve
- Control box
- 2 key-fob remotes
- Vacuum hose
- Power cable', 'The muffler must be fitted by an exhaust professional. Share your car model and pipe diameter with our team to confirm the size.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 71),
  ('Borla Valvetronic Exhaust, Dual Tip, Burnt Blue', 'EAC-01072', 'borla-valvetronic-exhaust-dual-burnt-carbon', 'valvetronic-exhaust-systems', 'Remote-controlled valvetronic muffler with twin burnt blue tips and Borla branding.', 'Open the valve for a fuller sound or close it for quieter driving.

- Listed as burnt and carbon', '', 'Polished muffler, burnt blue tips', '- Muffler with valve
- Control box
- 2 key-fob remotes
- Vacuum hose
- Power cable', 'The muffler must be fitted by an exhaust professional. Share your car model and pipe diameter with our team to confirm the size.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 72),
  ('Borla Valvetronic Exhaust, Dual Tip, Chrome', 'EAC-01073', 'borla-valvetronic-exhaust-dual-chrome-carbon', 'valvetronic-exhaust-systems', 'Remote-controlled valvetronic muffler with twin chrome tips and Borla branding.', 'Open the valve for a fuller sound or close it for quieter driving.

- Listed as chrome and carbon', '', 'Polished muffler, chrome tips', '- Muffler with valve
- Control box
- 2 key-fob remotes
- Vacuum hose
- Power cable', 'The muffler must be fitted by an exhaust professional. Share your car model and pipe diameter with our team to confirm the size.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 73),
  ('Borla Valvetronic Exhaust, Single Tip', 'EAC-01074', 'borla-valvetronic-exhaust-single', 'valvetronic-exhaust-systems', 'Remote-controlled valvetronic muffler with a single polished outlet and Borla branding.', 'Open the valve for a fuller sound or close it for quieter driving.', '', 'Polished', '- Muffler with valve
- Control box
- 2 key-fob remotes
- Vacuum hose
- Power cable', 'The muffler must be fitted by an exhaust professional. Share your car model and pipe diameter with our team to confirm the size.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 74),
  ('Borla Spitfire Exhaust, Dual Tip', 'EAC-01075', 'borla-spitfire-exhaust', 'valvetronic-exhaust-systems', 'Polished muffler with two long straight outlets and Borla branding.', 'Long twin pipes for a bold look at the rear.', '', 'Polished', '', 'The muffler must be fitted by an exhaust professional. Share your car model and pipe diameter with our team to confirm the size.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 75),
  ('HKS Free Flow Muffler with DB Killer', 'EAC-01076', 'hks-free-flow-muffler-db-killer', 'single-tip-exhausts', 'Free flow muffler with a burnt blue tip, removable DB killer insert and HKS branding.', 'The DB killer insert sits in the outlet to reduce the sound level.', '', 'Burnt blue tip', '', 'Tell our team your exhaust pipe''s outer diameter so we can confirm the fit.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 76),
  ('Remus Valvetronic Exhaust, T Shape Quad Setup', 'EAC-01077', 'remus-valvetronic-exhaust-t-shape', 'valvetronic-exhaust-systems', 'T-shaped remote-controlled valvetronic muffler with outlets on both sides and Remus branding.', 'Made for a quad-tip setup, with a valve on each side.', '', 'Polished', '- Muffler with valve
- Control box
- 2 key-fob remotes
- Vacuum hose
- Power cable', 'The muffler must be fitted by an exhaust professional. Share your car model and pipe diameter with our team to confirm the size.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 77),
  ('Remus Valvetronic Exhaust, Dual Tip, Burnt Blue', 'EAC-01078', 'remus-valvetronic-exhaust-dual-burnt-carbon', 'valvetronic-exhaust-systems', 'Remote-controlled valvetronic muffler with twin burnt blue tips and Remus branding.', 'Open the valve for a fuller sound or close it for quieter driving.

- Listed as burnt and carbon', '', 'Polished and black muffler, burnt blue tips', '- Muffler with valve
- Control box
- 2 key-fob remotes
- Vacuum hose
- Power cable', 'The muffler must be fitted by an exhaust professional. Share your car model and pipe diameter with our team to confirm the size.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 78),
  ('Remus Valvetronic Exhaust, Dual Tip, Chrome', 'EAC-01079', 'remus-valvetronic-exhaust-dual-chrome-carbon', 'valvetronic-exhaust-systems', 'Remote-controlled valvetronic muffler with twin chrome tips and Remus branding.', 'Open the valve for a fuller sound or close it for quieter driving.

- Listed as chrome and carbon', '', 'Polished muffler, chrome tips', '- Muffler with valve
- Control box
- 2 key-fob remotes
- Vacuum hose
- Power cable', 'The muffler must be fitted by an exhaust professional. Share your car model and pipe diameter with our team to confirm the size.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 79),
  ('Remus Valvetronic Exhaust, Single Tip', 'EAC-01080', 'remus-valvetronic-exhaust-single', 'valvetronic-exhaust-systems', 'Remote-controlled valvetronic muffler with a single polished outlet and Remus branding.', 'Open the valve for a fuller sound or close it for quieter driving.', '', 'Polished', '- Muffler with valve
- Control box
- 2 key-fob remotes
- Vacuum hose
- Power cable', 'The muffler must be fitted by an exhaust professional. Share your car model and pipe diameter with our team to confirm the size.', 'Exhaust modifications must comply with the noise and emission rules that apply to your vehicle. Please check before fitting.', false, 80),
  ('3 Fin Rear Diffuser for Volkswagen Polo', 'EAC-01081', 'polo-3-fin-diffuser', 'rear-diffusers', 'Gloss black rear diffuser with three large fins for the Volkswagen Polo.', 'Three deep fins for a clean, sporty rear.', '', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 81),
  ('5 Fin Rear Diffuser for Volkswagen Polo', 'EAC-01082', 'polo-5-fin-diffuser', 'rear-diffusers', 'Black rear diffuser with five fins for the Volkswagen Polo.', 'Shown fitted on two customer cars.', '', 'Black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 82),
  ('6 Fin Rear Diffuser for Volkswagen Polo', 'EAC-01083', 'polo-6-fin-diffuser', 'rear-diffusers', 'Gloss black rear diffuser with six fins and a red centre light for the Volkswagen Polo.', 'Wraps around the lower rear bumper, with a red light in the middle.', '', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 83),
  ('Batman Style Mirror Caps for Volkswagen Polo', 'EAC-01084', 'polo-batman-mirror-caps', 'exterior-trims', 'Pair of gloss black Batman style mirror caps for the Volkswagen Polo.', 'Pointed inner edges give the mirrors a sharper shape.', '', 'Gloss black', '- 1 left cap
- 1 right cap', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 84),
  ('Headlight Eyelids for Volkswagen Polo', 'EAC-01085', 'polo-headlight-eyelids', 'exterior-trims', 'Black eyelids that sit above the headlights of the Volkswagen Polo.', 'A small change that gives the front a more focused look.', '', 'Black', '- 1 left eyelid
- 1 right eyelid', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 85),
  ('GTI Style Body Kit for Volkswagen Polo', 'EAC-01086', 'polo-gti-body-kit', 'full-car-body-kits', 'Complete GTI style body kit for the Volkswagen Polo with bumpers, grille, lamps and side skirts.', 'Everything you see in the photo, including GT type side skirts.', '', 'Unpainted', '- Front bumper
- Rear bumper with diffuser
- GTI style grille
- Fog lamps and trims
- GT type side skirts', 'Painting and professional fitting are needed. Ask our team to confirm the exact parts included for your car.', '', false, 86),
  ('Carbon Fibre Bonnet for Volkswagen Polo', 'EAC-01087', 'polo-carbon-fibre-bonnet', 'bonnets', 'Vented carbon fibre bonnet for the Volkswagen Polo.', 'A visible carbon weave with a centre scoop and side vents.', 'Carbon fibre', 'Gloss carbon', '', 'Must be fitted and aligned by a professional, with the bonnet latch checked before driving. Ask our team to confirm the fit for your car.', '', false, 87),
  ('Q2 Style Tail Lamps for Volkswagen Polo', 'EAC-01088', 'polo-q2-style-tail-lamps', 'headlights-and-tail-lights', 'Dark tail lamps with a Q2 style red light pattern for the Volkswagen Polo.', 'A bold light signature, shown fitted on a white Polo.', '', 'Smoked', '', 'Ask our team to confirm the connector and fit for your car. Electrical fitting by a professional is recommended.', 'Lamp colour, brightness and alignment must comply with the rules that apply to your vehicle.', false, 88),
  ('Replacement Logo Set for Volkswagen Polo', 'EAC-01089', 'polo-replacement-logos', 'exterior-trims', 'Front and rear logo set for the 2011 to 2018 Volkswagen Polo, in gloss black or carbon-look.', 'Swap the chrome logos for a darker finish.

- Choose gloss black or carbon-look', '', 'Gloss black or carbon-look', '- 1 large logo
- 1 small logo', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 89),
  ('Front Splitter for Volkswagen Polo', 'EAC-01090', 'polo-specific-front-splitter', 'splitters', 'Front splitter shaped for the Volkswagen Polo, in gloss black or carbon-look.', 'Follows the shape of the Polo front bumper.

- Choose gloss black or carbon-look', '', 'Gloss black or carbon-look', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 90),
  ('Redline Headlamps for Volkswagen Polo', 'EAC-01091', 'polo-redline-headlamps', 'headlights-and-tail-lights', 'Black-housing projector style headlamps with a red line for the Volkswagen Polo.', 'Twin U-shaped light design with a GTI-inspired red line.', '', 'Black housing with red line', '- Left and right lamps', 'Ask our team to confirm the connector and fit for your car. Electrical fitting by a professional is recommended.', 'Lamp colour, brightness and alignment must comply with the rules that apply to your vehicle.', false, 91),
  ('Silverline Headlamps for Volkswagen Polo', 'EAC-01092', 'polo-silverline-headlamps', 'headlights-and-tail-lights', 'Projector style headlamps with a silver line for the Volkswagen Polo.', 'Twin U-shaped light design with a clean silver line. Watch the video to see it lit.', '', 'Black housing with silver line', '', 'Ask our team to confirm the connector and fit for your car. Electrical fitting by a professional is recommended.', 'Lamp colour, brightness and alignment must comply with the rules that apply to your vehicle.', false, 92),
  ('Window Louvres for Volkswagen Polo', 'EAC-01093', 'polo-window-louvres', 'exterior-trims', 'Pair of gloss black rear side window louvres for the 2011 to 2018 Volkswagen Polo.', 'Slatted covers that add a muscle car touch to the rear windows.', '', 'Gloss black', '- 1 left louvre
- 1 right louvre', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 93),
  ('WRC Style Body Kit for Volkswagen Polo', 'EAC-01094', 'polo-wrc-body-kit', 'full-car-body-kits', 'Complete WRC style conversion kit for the Volkswagen Polo with bumpers, grille and side skirts.', 'A rally-inspired transformation for the Polo.', '', 'Unpainted', '- Front bumper
- Rear bumper
- Grille
- Side skirts
- Fog lamps and trims shown', 'Painting and professional fitting are needed. Ask our team to confirm the exact parts included for your car.', '', false, 94),
  ('Batman Style Mirror Caps for Virtus and Slavia', 'EAC-01095', 'virtus-slavia-mirror-caps', 'exterior-trims', 'Pair of Batman style mirror caps for the Volkswagen Virtus and Skoda Slavia, in gloss black or carbon-look.', 'Pointed inner edges give the mirrors a sharper shape.

- Choose gloss black or carbon finish', '', 'Gloss black or carbon finish', '- 1 left cap
- 1 right cap', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 95),
  ('4 Fin Rear Diffuser for Volkswagen Virtus', 'EAC-01096', 'virtus-4-fin-diffuser', 'rear-diffusers', 'Three-piece gloss black rear diffuser with four fins for the Volkswagen Virtus.', 'A centre section with matching corner pieces.', '', 'Gloss black', '- 1 centre section
- 2 corner sections', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 96),
  ('Ducktail Spoiler for Virtus and Slavia', 'EAC-01097', 'virtus-slavia-ducktail-spoiler', 'spoilers', 'Gloss black ducktail boot spoiler for the Volkswagen Virtus and Skoda Slavia.', 'A raised edge that follows the boot line. Shown fitted on a Skoda Slavia.', '', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 97),
  ('Fog Lamp Covers for Volkswagen Virtus', 'EAC-01098', 'virtus-fog-lamp-covers', 'exterior-trims', 'Pair of gloss black ABS fog lamp covers for the Volkswagen Virtus.', 'Frames the fog lamps with slim blades. Shown fitted and off the car.', 'ABS', 'Gloss black', '- 1 left cover
- 1 right cover', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 98),
  ('Logo Set for Volkswagen Virtus, Black and Carbon', 'EAC-01099', 'virtus-logo-set-black-carbon', 'exterior-trims', 'Front and rear logo set for the Volkswagen Virtus in gloss black with carbon pattern.', 'Swap the chrome logos for a darker finish.', '', 'Gloss black with carbon pattern', '- 1 large logo
- 1 small logo', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 99),
  ('Logo Set for Volkswagen Virtus, Full Carbon Pattern', 'EAC-01100', 'virtus-logo-set-full-carbon', 'exterior-trims', 'Front and rear logo set for the Volkswagen Virtus in a full carbon pattern.', 'Swap the chrome logos for a carbon pattern.', '', 'Full carbon pattern', '- 1 large logo
- 1 small logo', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 100),
  ('M4 Style Lip Spoiler for Volkswagen Virtus', 'EAC-01101', 'virtus-m4-style-lip-spoiler', 'spoilers', 'Gloss black M4 style boot lip spoiler for the Volkswagen Virtus.', 'A slim lip with raised ends. Shown fitted and off the car.', '', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 101),
  ('Roof Spoiler for Volkswagen Virtus', 'EAC-01102', 'virtus-roof-spoiler', 'spoilers', 'Gloss black roof spoiler that sits above the rear window of the Volkswagen Virtus.', 'A slim blade that extends the roof line.', '', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 102),
  ('Front Splitter for Volkswagen Virtus', 'EAC-01103', 'virtus-front-splitter', 'splitters', 'Gloss black front splitter shaped for the Volkswagen Virtus.', 'Follows the shape of the Virtus front bumper. Also available with matching side skirts.', '', 'Gloss black', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 103),
  ('Side Skirts for Volkswagen Virtus', 'EAC-01104', 'virtus-side-skirts', 'side-skirts', 'Pair of gloss black side skirts shaped for the Volkswagen Virtus.', 'Lowers the look of the car from the side. Also available with the matching front splitter.', '', 'Gloss black', '- 1 left skirt
- 1 right skirt', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 104),
  ('GT Steering Badge for Volkswagen Virtus', 'EAC-01105', 'virtus-steering-gt-badge', 'interior-trims', 'GT badge trim for the lower spoke of the Volkswagen Virtus steering wheel, in red or carbon pattern.', 'A small detail you see on every drive.

- Choose gloss black with red edge or carbon pattern', '', 'Black with red edge, or carbon pattern', '', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 105),
  ('Window Louvres for Volkswagen Virtus', 'EAC-01106', 'virtus-window-louvres', 'exterior-trims', 'Pair of gloss black rear quarter window louvres for the Volkswagen Virtus.', 'Slatted covers for the small rear windows. Shown fitted and off the car.', '', 'Gloss black', '- 1 left louvre
- 1 right louvre', 'Ask our team to confirm the fit and fixing method for your car. Professional fitting is recommended.', '', false, 106)
) v(name, sku, slug, cat, short, description, material, colour, pack, install, road, uni, n) join public.categories c on c.slug = v.cat
on conflict do nothing;

insert into public.product_specifications (product_id, label, value, sort_order)
select p.id, v.label, v.value, v.n from (values
  ('universal-side-skirts-240cm-black-red', 'Listed size', '240 cm', 1),
  ('universal-side-skirts-gloss-black', 'Length options', '120 cm or 75 cm', 1),
  ('gloss-black-splitter-set-of-5', 'Pieces', '5', 1),
  ('gloss-black-splitter-set-red-edge', 'Pieces', '5', 1),
  ('carbon-finish-splitter-set-of-5', 'Pieces', '5', 1),
  ('universal-6-fin-diffuser-small', 'Fins', '6', 1),
  ('universal-7-fin-diffuser', 'Fins', '7', 1),
  ('ford-endeavour-carbon-fibre-steering-wheel', 'Shape', 'Flat bottom', 1),
  ('mahindra-thar-carbon-fibre-steering-wheel', 'Shape', 'Flat bottom', 1),
  ('suzuki-swift-carbon-look-steering-wheel', 'Shape', 'Flat bottom', 1),
  ('suzuki-swift-carbon-fibre-steering-wheel-rpm', 'Shape', 'Flat bottom', 1),
  ('suzuki-swift-carbon-fibre-steering-wheel-rpm', 'Shift lights', 'Yes', 2),
  ('suzuki-swift-carbon-fibre-steering-wheel', 'Shape', 'Flat bottom', 1),
  ('suzuki-swift-carbon-fibre-steering-wheel', 'Shift lights', 'No', 2),
  ('toyota-gr-lc300-carbon-look-steering-wheel', 'Style', 'LC300 GR', 1),
  ('toyota-lc250-carbon-look-steering-wheel', 'Style', 'LC250', 1),
  ('toyota-gr-lc300-carbon-fibre-steering-wheel', 'Style', 'LC300 GR', 1),
  ('volkswagen-polo-carbon-look-steering-wheel', 'Shape', 'Flat bottom', 1),
  ('volkswagen-polo-carbon-fibre-steering-wheel', 'Shape', 'Flat bottom', 1),
  ('volkswagen-polo-carbon-fibre-steering-wheel', 'Shift lights', 'No', 2),
  ('volkswagen-polo-carbon-fibre-steering-wheel-rpm', 'Shape', 'Flat bottom', 1),
  ('volkswagen-polo-carbon-fibre-steering-wheel-rpm', 'Shift lights', 'Yes', 2),
  ('volkswagen-virtus-carbon-fibre-steering-wheel', 'Shape', 'Flat bottom', 1),
  ('akrapovic-dual-exhaust-tip-carbon-fibre', 'Outlets', '2, round', 1),
  ('akrapovic-dual-exhaust-tips-carbon-pair', 'Outlets', '4, round', 1),
  ('akrapovic-dual-exhaust-tips-forged-carbon-pair', 'Outlets', '4, round', 1),
  ('akrapovic-single-exhaust-tip-coloured-forged-carbon', 'Outlets', '1, round', 1),
  ('akrapovic-single-exhaust-tip-carbon-fibre', 'Outlets', '1, round', 1),
  ('hks-dual-exhaust-tip-burnt-gold', 'Outlets', '2, round', 1),
  ('hks-dual-exhaust-tip-burnt-gold', 'Version', 'V1', 2),
  ('hks-dual-exhaust-tip-rainbow', 'Outlets', '2, round', 1),
  ('hks-dual-exhaust-tip-rainbow', 'Version', 'V2', 2),
  ('hks-dual-exhaust-tip-black-chrome-round', 'Outlets', '2, round', 1),
  ('hks-dual-exhaust-tip-black-chrome-round', 'Version', 'V3', 2),
  ('hks-dual-exhaust-tip-black-chrome-square', 'Outlets', '2, squared oval', 1),
  ('universal-conical-air-filter-kit-metal-pipe', 'Filter height', '155 mm', 1),
  ('universal-conical-air-filter-kit-metal-pipe', 'Filter inlet', '77 mm', 2),
  ('universal-conical-air-filter-kit-metal-pipe', 'Pipe outer diameter', '75.5 mm', 3),
  ('universal-conical-air-filter-kit-metal-pipe', 'Hose length', '500 mm', 4),
  ('borla-valvetronic-exhaust-dual-black-chrome', 'Outlets', '2', 1),
  ('borla-valvetronic-exhaust-dual-black-chrome', 'Control', 'Wireless remote', 2),
  ('borla-valvetronic-exhaust-dual-burnt-carbon', 'Outlets', '2', 1),
  ('borla-valvetronic-exhaust-dual-burnt-carbon', 'Control', 'Wireless remote', 2),
  ('borla-valvetronic-exhaust-dual-chrome-carbon', 'Outlets', '2', 1),
  ('borla-valvetronic-exhaust-dual-chrome-carbon', 'Control', 'Wireless remote', 2),
  ('borla-valvetronic-exhaust-single', 'Outlets', '1', 1),
  ('borla-valvetronic-exhaust-single', 'Control', 'Wireless remote', 2),
  ('borla-spitfire-exhaust', 'Outlets', '2', 1),
  ('hks-free-flow-muffler-db-killer', 'Outlets', '1, round', 1),
  ('remus-valvetronic-exhaust-t-shape', 'Layout', 'T shape, both sides', 1),
  ('remus-valvetronic-exhaust-t-shape', 'Control', 'Wireless remote', 2),
  ('remus-valvetronic-exhaust-dual-burnt-carbon', 'Outlets', '2', 1),
  ('remus-valvetronic-exhaust-dual-burnt-carbon', 'Control', 'Wireless remote', 2),
  ('remus-valvetronic-exhaust-dual-chrome-carbon', 'Outlets', '2', 1),
  ('remus-valvetronic-exhaust-dual-chrome-carbon', 'Control', 'Wireless remote', 2),
  ('remus-valvetronic-exhaust-single', 'Outlets', '1', 1),
  ('remus-valvetronic-exhaust-single', 'Control', 'Wireless remote', 2),
  ('polo-3-fin-diffuser', 'Fins', '3', 1),
  ('polo-5-fin-diffuser', 'Fins', '5', 1),
  ('polo-6-fin-diffuser', 'Fins', '6', 1),
  ('virtus-4-fin-diffuser', 'Fins', '4', 1)
) v(slug, label, value, n) join public.products p on p.slug = v.slug
where not exists (select 1 from public.product_specifications s where s.product_id = p.id and s.label = v.label);

insert into public.product_media (product_id, media_id, role, sort_order, is_cover)
select p.id, v.media::uuid, v.role::public.media_role, v.n, v.cover from (values
  ('universal-side-skirts-240cm-black-red', '00000000-0000-4000-a000-000000200001', 'photo', 1, true),
  ('universal-side-skirts-240cm-black-red', '00000000-0000-4000-a000-000000200000', 'photo', 2, false),
  ('universal-side-skirts-gloss-black', '00000000-0000-4000-a000-000000200007', 'photo', 1, true),
  ('gloss-black-splitter-set-of-5', '00000000-0000-4000-a000-000000200011', 'photo', 1, true),
  ('gloss-black-splitter-set-of-5', '00000000-0000-4000-a000-000000200002', 'photo', 2, false),
  ('gloss-black-splitter-set-red-edge', '00000000-0000-4000-a000-000000200012', 'photo', 1, true),
  ('carbon-finish-splitter-set-of-5', '00000000-0000-4000-a000-000000200008', 'photo', 1, true),
  ('front-rocket-splitter-gloss-black', '00000000-0000-4000-a000-000000200010', 'photo', 1, true),
  ('front-rocket-splitter-gloss-black', '00000000-0000-4000-a000-000000200009', 'photo', 2, false),
  ('fish-cut-rear-bumper-skirts', '00000000-0000-4000-a000-000000200003', 'photo', 1, true),
  ('fish-cut-rear-bumper-skirts', '00000000-0000-4000-a000-000000200004', 'photo', 2, false),
  ('universal-rear-bumper-canards', '00000000-0000-4000-a000-000000200006', 'photo', 1, true),
  ('universal-rear-bumper-canards', '00000000-0000-4000-a000-000000200005', 'photo', 2, false),
  ('universal-6-fin-diffuser-small', '00000000-0000-4000-a000-000000200017', 'photo', 1, true),
  ('universal-7-fin-diffuser', '00000000-0000-4000-a000-000000200018', 'photo', 1, true),
  ('universal-7-fin-diffuser', '00000000-0000-4000-a000-000000200216', 'photo', 2, false),
  ('sedan-gt-wing-spoiler', '00000000-0000-4000-a000-000000200020', 'photo', 1, true),
  ('sedan-gt-wing-spoiler', '00000000-0000-4000-a000-000000200019', 'photo', 2, false),
  ('hatchback-spoiler-baleno-fronx', '00000000-0000-4000-a000-000000200024', 'photo', 1, true),
  ('hatchback-spoiler-baleno-fronx', '00000000-0000-4000-a000-000000200022', 'photo', 2, false),
  ('hatchback-spoiler-baleno-fronx', '00000000-0000-4000-a000-000000200021', 'photo', 3, false),
  ('batman-spoiler-suzuki-swift', '00000000-0000-4000-a000-000000200073', 'photo', 1, true),
  ('batman-spoiler-volkswagen-polo', '00000000-0000-4000-a000-000000200196', 'photo', 1, true),
  ('mammoth-big-wing-spoiler', '00000000-0000-4000-a000-000000200026', 'photo', 1, true),
  ('mammoth-big-wing-spoiler', '00000000-0000-4000-a000-000000200027', 'photo', 2, false),
  ('mammoth-big-wing-spoiler', '00000000-0000-4000-a000-000000200028', 'photo', 3, false),
  ('swift-double-monster-spoiler', '00000000-0000-4000-a000-000000200093', 'photo', 1, true),
  ('swift-double-monster-spoiler', '00000000-0000-4000-a000-000000200094', 'photo', 2, false),
  ('universal-hatchback-sleek-spoiler', '00000000-0000-4000-a000-000000200031', 'photo', 1, true),
  ('v-cut-sedan-spoiler', '00000000-0000-4000-a000-000000200037', 'photo', 1, true),
  ('v-cut-sedan-spoiler', '00000000-0000-4000-a000-000000200035', 'photo', 2, false),
  ('v-cut-sedan-spoiler', '00000000-0000-4000-a000-000000200038', 'photo', 3, false),
  ('ford-endeavour-carbon-fibre-steering-wheel', '00000000-0000-4000-a000-000000200040', 'photo', 1, true),
  ('mahindra-thar-carbon-fibre-steering-wheel', '00000000-0000-4000-a000-000000200041', 'photo', 1, true),
  ('suzuki-swift-carbon-look-steering-wheel', '00000000-0000-4000-a000-000000200042', 'photo', 1, true),
  ('suzuki-swift-carbon-fibre-steering-wheel-rpm', '00000000-0000-4000-a000-000000200044', 'photo', 1, true),
  ('suzuki-swift-carbon-fibre-steering-wheel-rpm', '00000000-0000-4000-a000-000000200043', 'photo', 2, false),
  ('suzuki-swift-carbon-fibre-steering-wheel', '00000000-0000-4000-a000-000000200045', 'photo', 1, true),
  ('toyota-gr-lc300-carbon-look-steering-wheel', '00000000-0000-4000-a000-000000200046', 'photo', 1, true),
  ('toyota-gr-lc300-carbon-look-steering-wheel', '00000000-0000-4000-a000-000000200048', 'photo', 2, false),
  ('toyota-lc250-carbon-look-steering-wheel', '00000000-0000-4000-a000-000000200047', 'photo', 1, true),
  ('toyota-gr-lc300-carbon-fibre-steering-wheel', '00000000-0000-4000-a000-000000200049', 'photo', 1, true),
  ('volkswagen-polo-carbon-look-steering-wheel', '00000000-0000-4000-a000-000000200050', 'photo', 1, true),
  ('volkswagen-polo-carbon-fibre-steering-wheel', '00000000-0000-4000-a000-000000200051', 'photo', 1, true),
  ('volkswagen-polo-carbon-fibre-steering-wheel-rpm', '00000000-0000-4000-a000-000000200052', 'photo', 1, true),
  ('volkswagen-virtus-carbon-fibre-steering-wheel', '00000000-0000-4000-a000-000000200054', 'photo', 1, true),
  ('volkswagen-virtus-carbon-fibre-steering-wheel', '00000000-0000-4000-a000-000000200053', 'photo', 2, false),
  ('honda-civic-2020-mugen-wide-body-kit', '00000000-0000-4000-a000-000000200055', 'photo', 1, true),
  ('honda-civic-mugen-rr-body-kit', '00000000-0000-4000-a000-000000200065', 'photo', 1, true),
  ('honda-civic-mugen-rr-body-kit', '00000000-0000-4000-a000-000000200061', 'photo', 2, false),
  ('honda-civic-mugen-rr-body-kit', '00000000-0000-4000-a000-000000200062', 'photo', 3, false),
  ('honda-civic-2010-headlights', '00000000-0000-4000-a000-000000200060', 'photo', 1, true),
  ('honda-civic-2010-headlights', '00000000-0000-4000-a000-000000201059', 'photo', 2, false),
  ('honda-civic-2010-tail-lights', '00000000-0000-4000-a000-000000200066', 'photo', 1, true),
  ('honda-civic-2010-tail-lights', '00000000-0000-4000-a000-000000202059', 'photo', 2, false),
  ('suzuki-swift-c-style-tail-lamps', '00000000-0000-4000-a000-000000200072', 'photo', 1, true),
  ('suzuki-swift-mercedes-style-tail-lamps', '00000000-0000-4000-a000-000000200075', 'photo', 1, true),
  ('suzuki-swift-mercedes-style-tail-lamps', '00000000-0000-4000-a000-000000201076', 'photo', 2, false),
  ('suzuki-swift-carbon-fibre-bonnet', '00000000-0000-4000-a000-000000200082', 'photo', 1, true),
  ('suzuki-swift-carbon-fibre-bonnet', '00000000-0000-4000-a000-000000200079', 'photo', 2, false),
  ('suzuki-swift-carbon-fibre-bonnet', '00000000-0000-4000-a000-000000200080', 'photo', 3, false),
  ('suzuki-swift-carbon-fibre-bonnet', '00000000-0000-4000-a000-000000200081', 'photo', 4, false),
  ('suzuki-swift-rs-body-kit', '00000000-0000-4000-a000-000000200088', 'photo', 1, true),
  ('suzuki-swift-rs-body-kit', '00000000-0000-4000-a000-000000201084', 'photo', 2, false),
  ('suzuki-swift-rs-grille', '00000000-0000-4000-a000-000000200089', 'photo', 1, true),
  ('suzuki-swift-taiwan-headlamps', '00000000-0000-4000-a000-000000200091', 'photo', 1, true),
  ('suzuki-swift-taiwan-headlamps', '00000000-0000-4000-a000-000000200090', 'photo', 2, false),
  ('suzuki-swift-batman-mirror-caps', '00000000-0000-4000-a000-000000200092', 'photo', 1, true),
  ('akrapovic-dual-exhaust-tip-carbon-fibre', '00000000-0000-4000-a000-000000200104', 'photo', 1, true),
  ('akrapovic-dual-exhaust-tip-carbon-fibre', '00000000-0000-4000-a000-000000200095', 'photo', 2, false),
  ('akrapovic-dual-exhaust-tips-carbon-pair', '00000000-0000-4000-a000-000000200096', 'photo', 1, true),
  ('akrapovic-dual-exhaust-tips-forged-carbon-pair', '00000000-0000-4000-a000-000000200103', 'photo', 1, true),
  ('akrapovic-single-exhaust-tip-coloured-forged-carbon', '00000000-0000-4000-a000-000000200100', 'photo', 1, true),
  ('akrapovic-single-exhaust-tip-coloured-forged-carbon', '00000000-0000-4000-a000-000000200097', 'photo', 2, false),
  ('akrapovic-single-exhaust-tip-coloured-forged-carbon', '00000000-0000-4000-a000-000000200098', 'photo', 3, false),
  ('akrapovic-single-exhaust-tip-coloured-forged-carbon', '00000000-0000-4000-a000-000000200099', 'photo', 4, false),
  ('akrapovic-single-exhaust-tip-coloured-forged-carbon', '00000000-0000-4000-a000-000000200101', 'photo', 5, false),
  ('akrapovic-single-exhaust-tip-carbon-fibre', '00000000-0000-4000-a000-000000200105', 'photo', 1, true),
  ('hks-dual-exhaust-tip-burnt-gold', '00000000-0000-4000-a000-000000200107', 'photo', 1, true),
  ('hks-dual-exhaust-tip-rainbow', '00000000-0000-4000-a000-000000200108', 'photo', 1, true),
  ('hks-dual-exhaust-tip-black-chrome-round', '00000000-0000-4000-a000-000000200109', 'photo', 1, true),
  ('hks-dual-exhaust-tip-black-chrome-square', '00000000-0000-4000-a000-000000200110', 'photo', 1, true),
  ('universal-conical-air-filter-kit-metal-pipe', '00000000-0000-4000-a000-000000200112', 'photo', 1, true),
  ('universal-conical-air-filter-kit-metal-pipe', '00000000-0000-4000-a000-000000200113', 'photo', 2, false),
  ('flexible-air-intake-pipe', '00000000-0000-4000-a000-000000200114', 'photo', 1, true),
  ('hks-mushroom-air-filter', '00000000-0000-4000-a000-000000200115', 'photo', 1, true),
  ('kn-apollo-air-filter', '00000000-0000-4000-a000-000000200120', 'photo', 1, true),
  ('kn-apollo-air-filter', '00000000-0000-4000-a000-000000200117', 'photo', 2, false),
  ('kn-apollo-air-filter', '00000000-0000-4000-a000-000000200118', 'photo', 3, false),
  ('kn-apollo-air-filter', '00000000-0000-4000-a000-000000200119', 'photo', 4, false),
  ('kn-apollo-air-filter', '00000000-0000-4000-a000-000000200116', 'photo', 5, false),
  ('kn-apollo-air-filter', '00000000-0000-4000-a000-000000200121', 'photo', 6, false),
  ('carbon-fibre-air-intake-kit', '00000000-0000-4000-a000-000000200134', 'photo', 1, true),
  ('carbon-fibre-air-intake-kit', '00000000-0000-4000-a000-000000200133', 'photo', 2, false),
  ('carbon-fibre-air-intake-kit', '00000000-0000-4000-a000-000000200135', 'photo', 3, false),
  ('universal-conical-air-filter', '00000000-0000-4000-a000-000000200137', 'photo', 1, true),
  ('universal-conical-air-filter', '00000000-0000-4000-a000-000000200138', 'photo', 2, false),
  ('universal-conical-air-filter', '00000000-0000-4000-a000-000000200136', 'photo', 3, false),
  ('borla-valvetronic-exhaust-dual-black-chrome', '00000000-0000-4000-a000-000000200162', 'photo', 1, true),
  ('borla-valvetronic-exhaust-dual-burnt-carbon', '00000000-0000-4000-a000-000000200164', 'photo', 1, true),
  ('borla-valvetronic-exhaust-dual-burnt-carbon', '00000000-0000-4000-a000-000000200163', 'photo', 2, false),
  ('borla-valvetronic-exhaust-dual-chrome-carbon', '00000000-0000-4000-a000-000000200166', 'photo', 1, true),
  ('borla-valvetronic-exhaust-dual-chrome-carbon', '00000000-0000-4000-a000-000000200165', 'photo', 2, false),
  ('borla-valvetronic-exhaust-single', '00000000-0000-4000-a000-000000200168', 'photo', 1, true),
  ('borla-valvetronic-exhaust-single', '00000000-0000-4000-a000-000000200167', 'photo', 2, false),
  ('borla-spitfire-exhaust', '00000000-0000-4000-a000-000000200169', 'photo', 1, true),
  ('hks-free-flow-muffler-db-killer', '00000000-0000-4000-a000-000000200172', 'photo', 1, true),
  ('hks-free-flow-muffler-db-killer', '00000000-0000-4000-a000-000000200170', 'photo', 2, false),
  ('hks-free-flow-muffler-db-killer', '00000000-0000-4000-a000-000000200171', 'photo', 3, false),
  ('remus-valvetronic-exhaust-t-shape', '00000000-0000-4000-a000-000000200173', 'photo', 1, true),
  ('remus-valvetronic-exhaust-t-shape', '00000000-0000-4000-a000-000000200174', 'photo', 2, false),
  ('remus-valvetronic-exhaust-dual-burnt-carbon', '00000000-0000-4000-a000-000000200175', 'photo', 1, true),
  ('remus-valvetronic-exhaust-dual-chrome-carbon', '00000000-0000-4000-a000-000000200176', 'photo', 1, true),
  ('remus-valvetronic-exhaust-single', '00000000-0000-4000-a000-000000200177', 'photo', 1, true),
  ('remus-valvetronic-exhaust-single', '00000000-0000-4000-a000-000000200178', 'photo', 2, false),
  ('polo-3-fin-diffuser', '00000000-0000-4000-a000-000000200187', 'photo', 1, true),
  ('polo-5-fin-diffuser', '00000000-0000-4000-a000-000000200190', 'photo', 1, true),
  ('polo-5-fin-diffuser', '00000000-0000-4000-a000-000000200189', 'photo', 2, false),
  ('polo-6-fin-diffuser', '00000000-0000-4000-a000-000000200191', 'photo', 1, true),
  ('polo-6-fin-diffuser', '00000000-0000-4000-a000-000000200192', 'photo', 2, false),
  ('polo-batman-mirror-caps', '00000000-0000-4000-a000-000000200195', 'photo', 1, true),
  ('polo-headlight-eyelids', '00000000-0000-4000-a000-000000200198', 'photo', 1, true),
  ('polo-gti-body-kit', '00000000-0000-4000-a000-000000200199', 'photo', 1, true),
  ('polo-carbon-fibre-bonnet', '00000000-0000-4000-a000-000000200200', 'photo', 1, true),
  ('polo-carbon-fibre-bonnet', '00000000-0000-4000-a000-000000200202', 'photo', 2, false),
  ('polo-q2-style-tail-lamps', '00000000-0000-4000-a000-000000200206', 'photo', 1, true),
  ('polo-replacement-logos', '00000000-0000-4000-a000-000000200207', 'photo', 1, true),
  ('polo-replacement-logos', '00000000-0000-4000-a000-000000200208', 'photo', 2, false),
  ('polo-specific-front-splitter', '00000000-0000-4000-a000-000000200209', 'photo', 1, true),
  ('polo-redline-headlamps', '00000000-0000-4000-a000-000000200211', 'photo', 1, true),
  ('polo-redline-headlamps', '00000000-0000-4000-a000-000000200210', 'photo', 2, false),
  ('polo-silverline-headlamps', '00000000-0000-4000-a000-000000201212', 'photo', 1, true),
  ('polo-window-louvres', '00000000-0000-4000-a000-000000200213', 'photo', 1, true),
  ('polo-wrc-body-kit', '00000000-0000-4000-a000-000000200214', 'photo', 1, true),
  ('virtus-slavia-mirror-caps', '00000000-0000-4000-a000-000000200219', 'photo', 1, true),
  ('virtus-slavia-mirror-caps', '00000000-0000-4000-a000-000000200218', 'photo', 2, false),
  ('virtus-4-fin-diffuser', '00000000-0000-4000-a000-000000200220', 'photo', 1, true),
  ('virtus-slavia-ducktail-spoiler', '00000000-0000-4000-a000-000000201221', 'photo', 1, true),
  ('virtus-fog-lamp-covers', '00000000-0000-4000-a000-000000200237', 'photo', 1, true),
  ('virtus-logo-set-black-carbon', '00000000-0000-4000-a000-000000200223', 'photo', 1, true),
  ('virtus-logo-set-full-carbon', '00000000-0000-4000-a000-000000200224', 'photo', 1, true),
  ('virtus-m4-style-lip-spoiler', '00000000-0000-4000-a000-000000200225', 'photo', 1, true),
  ('virtus-m4-style-lip-spoiler', '00000000-0000-4000-a000-000000200216', 'photo', 2, false),
  ('virtus-roof-spoiler', '00000000-0000-4000-a000-000000200226', 'photo', 1, true),
  ('virtus-front-splitter', '00000000-0000-4000-a000-000000200227', 'photo', 1, true),
  ('virtus-front-splitter', '00000000-0000-4000-a000-000000200229', 'photo', 2, false),
  ('virtus-side-skirts', '00000000-0000-4000-a000-000000200230', 'photo', 1, true),
  ('virtus-side-skirts', '00000000-0000-4000-a000-000000200228', 'photo', 2, false),
  ('virtus-side-skirts', '00000000-0000-4000-a000-000000200229', 'photo', 3, false),
  ('virtus-steering-gt-badge', '00000000-0000-4000-a000-000000200231', 'photo', 1, true),
  ('virtus-steering-gt-badge', '00000000-0000-4000-a000-000000200232', 'photo', 2, false),
  ('virtus-window-louvres', '00000000-0000-4000-a000-000000200235', 'photo', 1, true),
  ('virtus-window-louvres', '00000000-0000-4000-a000-000000200233', 'photo', 2, false),
  ('virtus-window-louvres', '00000000-0000-4000-a000-000000200234', 'photo', 3, false),
  ('front-splitter-side-skirt-set-black-red', '00000000-0000-4000-a000-000000200014', 'photo', 5, false),
  ('front-splitter-side-skirt-set-black-red', '00000000-0000-4000-a000-000000200013', 'photo', 6, false),
  ('front-splitter-side-skirt-set-black-red', '00000000-0000-4000-a000-000000200015', 'photo', 7, false),
  ('air-intake-kit-with-cone-filter-red', '00000000-0000-4000-a000-000000200127', 'photo', 5, false),
  ('air-intake-kit-with-cone-filter-red', '00000000-0000-4000-a000-000000200128', 'photo', 6, false),
  ('air-intake-kit-with-cone-filter-red', '00000000-0000-4000-a000-000000200129', 'photo', 7, false),
  ('air-intake-kit-with-cone-filter-red', '00000000-0000-4000-a000-000000200130', 'photo', 8, false),
  ('kn-cone-air-filter-14084-2', '00000000-0000-4000-a000-000000200126', 'photo', 5, false),
  ('remote-control-exhaust-valve-kit', '00000000-0000-4000-a000-000000200180', 'photo', 5, false),
  ('remote-control-exhaust-valve-kit', '00000000-0000-4000-a000-000000205001', 'exhaust_sound', 21, false),
  ('remote-control-exhaust-valve-kit', '00000000-0000-4000-a000-000000205002', 'demo_video', 22, false),
  ('borla-valvetronic-exhaust-single', '00000000-0000-4000-a000-000000205003', 'demo_video', 23, false),
  ('suzuki-swift-mercedes-style-tail-lamps', '00000000-0000-4000-a000-000000205004', 'demo_video', 24, false),
  ('polo-silverline-headlamps', '00000000-0000-4000-a000-000000205005', 'demo_video', 25, false),
  ('swift-double-monster-spoiler', '00000000-0000-4000-a000-000000205006', 'demo_video', 26, false)
) v(slug, media, role, n, cover) join public.products p on p.slug = v.slug
on conflict do nothing;

insert into public.product_compatibility (product_id, brand_id, model_id, year_from, year_to)
select p.id, b.id, m.id, v.y1::int, v.y2::int from (values
  ('hatchback-spoiler-baleno-fronx', 'maruti-suzuki', 'baleno', null, null),
  ('hatchback-spoiler-baleno-fronx', 'maruti-suzuki', 'fronx', null, null),
  ('batman-spoiler-suzuki-swift', 'maruti-suzuki', 'swift', 2018, 2023),
  ('batman-spoiler-volkswagen-polo', 'volkswagen', 'polo', null, null),
  ('swift-double-monster-spoiler', 'maruti-suzuki', 'swift', 2018, 2023),
  ('swift-double-monster-spoiler', 'maruti-suzuki', 'swift', 2025, 2025),
  ('ford-endeavour-carbon-fibre-steering-wheel', 'ford', 'endeavour', null, null),
  ('mahindra-thar-carbon-fibre-steering-wheel', 'mahindra', 'thar', null, null),
  ('suzuki-swift-carbon-look-steering-wheel', 'maruti-suzuki', 'swift', 2018, 2023),
  ('suzuki-swift-carbon-fibre-steering-wheel-rpm', 'maruti-suzuki', 'swift', 2018, 2023),
  ('suzuki-swift-carbon-fibre-steering-wheel', 'maruti-suzuki', 'swift', 2018, 2023),
  ('toyota-gr-lc300-carbon-look-steering-wheel', 'toyota', null, null, null),
  ('toyota-lc250-carbon-look-steering-wheel', 'toyota', null, null, null),
  ('toyota-gr-lc300-carbon-fibre-steering-wheel', 'toyota', null, null, null),
  ('volkswagen-polo-carbon-look-steering-wheel', 'volkswagen', 'polo', null, null),
  ('volkswagen-polo-carbon-fibre-steering-wheel', 'volkswagen', 'polo', null, null),
  ('volkswagen-polo-carbon-fibre-steering-wheel-rpm', 'volkswagen', 'polo', null, null),
  ('volkswagen-virtus-carbon-fibre-steering-wheel', 'volkswagen', 'virtus', null, null),
  ('honda-civic-2020-mugen-wide-body-kit', 'honda', 'civic', 2020, 2020),
  ('honda-civic-mugen-rr-body-kit', 'honda', 'civic', 2010, 2010),
  ('honda-civic-2010-headlights', 'honda', 'civic', 2010, 2010),
  ('honda-civic-2010-tail-lights', 'honda', 'civic', 2010, 2010),
  ('suzuki-swift-c-style-tail-lamps', 'maruti-suzuki', 'swift', 2018, 2023),
  ('suzuki-swift-mercedes-style-tail-lamps', 'maruti-suzuki', 'swift', 2018, 2023),
  ('suzuki-swift-carbon-fibre-bonnet', 'maruti-suzuki', 'swift', 2018, 2023),
  ('suzuki-swift-rs-body-kit', 'maruti-suzuki', 'swift', 2018, 2023),
  ('suzuki-swift-rs-grille', 'maruti-suzuki', 'swift', 2018, 2023),
  ('suzuki-swift-taiwan-headlamps', 'maruti-suzuki', 'swift', 2018, 2023),
  ('suzuki-swift-batman-mirror-caps', 'maruti-suzuki', 'swift', 2018, 2023),
  ('suzuki-swift-batman-mirror-caps', 'maruti-suzuki', 'swift', 2025, 2025),
  ('polo-3-fin-diffuser', 'volkswagen', 'polo', null, null),
  ('polo-5-fin-diffuser', 'volkswagen', 'polo', null, null),
  ('polo-6-fin-diffuser', 'volkswagen', 'polo', null, null),
  ('polo-batman-mirror-caps', 'volkswagen', 'polo', null, null),
  ('polo-headlight-eyelids', 'volkswagen', 'polo', null, null),
  ('polo-gti-body-kit', 'volkswagen', 'polo', null, null),
  ('polo-carbon-fibre-bonnet', 'volkswagen', 'polo', null, null),
  ('polo-q2-style-tail-lamps', 'volkswagen', 'polo', null, null),
  ('polo-replacement-logos', 'volkswagen', 'polo', 2011, 2018),
  ('polo-specific-front-splitter', 'volkswagen', 'polo', null, null),
  ('polo-redline-headlamps', 'volkswagen', 'polo', null, null),
  ('polo-silverline-headlamps', 'volkswagen', 'polo', null, null),
  ('polo-window-louvres', 'volkswagen', 'polo', 2011, 2018),
  ('polo-wrc-body-kit', 'volkswagen', 'polo', null, null),
  ('virtus-slavia-mirror-caps', 'volkswagen', 'virtus', null, null),
  ('virtus-slavia-mirror-caps', 'skoda', 'slavia', null, null),
  ('virtus-4-fin-diffuser', 'volkswagen', 'virtus', null, null),
  ('virtus-slavia-ducktail-spoiler', 'volkswagen', 'virtus', null, null),
  ('virtus-slavia-ducktail-spoiler', 'skoda', 'slavia', null, null),
  ('virtus-fog-lamp-covers', 'volkswagen', 'virtus', null, null),
  ('virtus-logo-set-black-carbon', 'volkswagen', 'virtus', null, null),
  ('virtus-logo-set-full-carbon', 'volkswagen', 'virtus', null, null),
  ('virtus-m4-style-lip-spoiler', 'volkswagen', 'virtus', null, null),
  ('virtus-roof-spoiler', 'volkswagen', 'virtus', null, null),
  ('virtus-front-splitter', 'volkswagen', 'virtus', null, null),
  ('virtus-side-skirts', 'volkswagen', 'virtus', null, null),
  ('virtus-steering-gt-badge', 'volkswagen', 'virtus', null, null),
  ('virtus-window-louvres', 'volkswagen', 'virtus', null, null)
) v(slug, brand, model, y1, y2) join public.products p on p.slug = v.slug join public.car_brands b on b.slug = v.brand left join public.car_models m on m.brand_id = b.id and m.slug = v.model
where not exists (select 1 from public.product_compatibility c where c.product_id = p.id and c.brand_id = b.id and c.model_id is not distinct from m.id and c.year_from is not distinct from v.y1::int);

insert into public.gallery_items (category_id, media_id, title, sort_order)
select c.id, '00000000-0000-4000-a000-000000205007', 'Valvetronic exhaust on a Volkswagen Polo', 1 from public.gallery_categories c
where c.slug = 'exhaust-sound' and not exists (select 1 from public.gallery_items g where g.media_id = '00000000-0000-4000-a000-000000205007');

-- Keep automatic SKUs ahead of the ones used above.
select setval('public.product_sku_seq', greatest((select last_value from public.product_sku_seq), 1106));
