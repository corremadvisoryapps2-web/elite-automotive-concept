-- Cars sold in India, everyday and luxury, so visitors can choose their own car even before a part is listed for it.
-- This only fills the list of cars. It says nothing about which products fit them. Cars that exist already are kept.
alter table public.car_brands add column is_luxury boolean not null default false;

insert into public.car_brands (name, slug, is_luxury) values
  ('Maruti Suzuki', 'maruti-suzuki', false),
  ('Hyundai', 'hyundai', false),
  ('Tata', 'tata', false),
  ('Mahindra', 'mahindra', false),
  ('Toyota', 'toyota', false),
  ('Honda', 'honda', false),
  ('Kia', 'kia', false),
  ('Volkswagen', 'volkswagen', false),
  ('Skoda', 'skoda', false),
  ('Ford', 'ford', false),
  ('Renault', 'renault', false),
  ('Nissan', 'nissan', false),
  ('MG', 'mg', false),
  ('Jeep', 'jeep', false),
  ('Citroen', 'citroen', false),
  ('Isuzu', 'isuzu', false),
  ('BYD', 'byd', false),
  ('Chevrolet', 'chevrolet', false),
  ('Fiat', 'fiat', false),
  ('Datsun', 'datsun', false),
  ('Mitsubishi', 'mitsubishi', false),
  ('Force Motors', 'force-motors', false),
  ('Hindustan Motors', 'hindustan-motors', false),
  ('VinFast', 'vinfast', false),
  ('Mercedes-Benz', 'mercedes-benz', true),
  ('BMW', 'bmw', true),
  ('Audi', 'audi', true),
  ('Volvo', 'volvo', true),
  ('Jaguar', 'jaguar', true),
  ('Land Rover', 'land-rover', true),
  ('Lexus', 'lexus', true),
  ('Porsche', 'porsche', true),
  ('MINI', 'mini', true),
  ('Tesla', 'tesla', true),
  ('Lamborghini', 'lamborghini', true),
  ('Ferrari', 'ferrari', true),
  ('Bentley', 'bentley', true),
  ('Rolls-Royce', 'rolls-royce', true),
  ('Aston Martin', 'aston-martin', true),
  ('Maserati', 'maserati', true),
  ('McLaren', 'mclaren', true),
  ('Lotus', 'lotus', true)
on conflict (slug) do update set is_luxury = excluded.is_luxury;

insert into public.car_models (brand_id, name, slug)
select b.id, m.name, m.slug
from (values
  ('maruti-suzuki', '800|A-Star|Alto|Alto K10|Baleno|Brezza|Celerio|Ciaz|Dzire|Eeco|Ertiga|Esteem|e Vitara|Fronx|Grand Vitara|Gypsy|Ignis|Invicto|Jimny|Ritz|S-Cross|S-Presso|Swift|SX4|Victoris|Vitara Brezza|Wagon R|XL6|Zen|Zen Estilo', '800|a-star|alto|alto-k10|baleno|brezza|celerio|ciaz|dzire|eeco|ertiga|esteem|e-vitara|fronx|grand-vitara|gypsy|ignis|invicto|jimny|ritz|s-cross|s-presso|swift|sx4|victoris|vitara-brezza|wagon-r|xl6|zen|zen-estilo'),
  ('hyundai', 'Accent|Alcazar|Aura|Creta|Creta Electric|Elantra|Elite i20|Eon|Exter|Getz|Grand i10|Grand i10 Nios|i10|i20|i20 N Line|Ioniq 5|Kona Electric|Santa Fe|Santro|Sonata|Tucson|Venue|Venue N Line|Verna|Xcent', 'accent|alcazar|aura|creta|creta-electric|elantra|elite-i20|eon|exter|getz|grand-i10|grand-i10-nios|i10|i20|i20-n-line|ioniq-5|kona-electric|santa-fe|santro|sonata|tucson|venue|venue-n-line|verna|xcent'),
  ('tata', 'Altroz|Aria|Bolt|Curvv|Harrier|Hexa|Indica|Indigo|Manza|Nano|Nexon|Nexon EV|Punch|Punch EV|Safari|Sierra|Sumo|Tiago|Tigor|Zest', 'altroz|aria|bolt|curvv|harrier|hexa|indica|indigo|manza|nano|nexon|nexon-ev|punch|punch-ev|safari|sierra|sumo|tiago|tigor|zest'),
  ('mahindra', 'BE 6|Bolero|Bolero Neo|KUV100|Marazzo|Scorpio|Scorpio Classic|Scorpio-N|Thar|Thar Roxx|TUV300|Verito|XEV 9e|XUV300|XUV 3XO|XUV400|XUV500|XUV700', 'be-6|bolero|bolero-neo|kuv100|marazzo|scorpio|scorpio-classic|scorpio-n|thar|thar-roxx|tuv300|verito|xev-9e|xuv300|xuv-3xo|xuv400|xuv500|xuv700'),
  ('toyota', 'Camry|Corolla|Corolla Altis|Etios|Etios Cross|Etios Liva|Fortuner|Fortuner Legender|Glanza|Hilux|Innova|Innova Crysta|Innova Hycross|Land Cruiser|Land Cruiser Prado|Qualis|Rumion|Urban Cruiser|Urban Cruiser Hyryder|Urban Cruiser Taisor|Vellfire|Yaris', 'camry|corolla|corolla-altis|etios|etios-cross|etios-liva|fortuner|fortuner-legender|glanza|hilux|innova|innova-crysta|innova-hycross|land-cruiser|land-cruiser-prado|qualis|rumion|urban-cruiser|urban-cruiser-hyryder|urban-cruiser-taisor|vellfire|yaris'),
  ('honda', 'Accord|Amaze|BR-V|Brio|City|Civic|CR-V|Elevate|Jazz|Mobilio|WR-V', 'accord|amaze|br-v|brio|city|civic|cr-v|elevate|jazz|mobilio|wr-v'),
  ('kia', 'Carens|Carens Clavis|Carnival|EV6|EV9|Seltos|Sonet|Syros', 'carens|carens-clavis|carnival|ev6|ev9|seltos|sonet|syros'),
  ('volkswagen', 'Ameo|Beetle|Golf GTI|Jetta|Passat|Polo|Polo GTI|T-Roc|Taigun|Tiguan|Tiguan Allspace|Touareg|Vento|Virtus', 'ameo|beetle|golf-gti|jetta|passat|polo|polo-gti|t-roc|taigun|tiguan|tiguan-allspace|touareg|vento|virtus'),
  ('skoda', 'Fabia|Karoq|Kodiaq|Kushaq|Kylaq|Laura|Octavia|Octavia RS|Rapid|Slavia|Superb|Yeti', 'fabia|karoq|kodiaq|kushaq|kylaq|laura|octavia|octavia-rs|rapid|slavia|superb|yeti'),
  ('ford', 'Aspire|EcoSport|Endeavour|Fiesta|Figo|Freestyle|Fusion|Ikon|Mustang', 'aspire|ecosport|endeavour|fiesta|figo|freestyle|fusion|ikon|mustang'),
  ('renault', 'Captur|Duster|Fluence|Kiger|Koleos|Kwid|Lodgy|Pulse|Scala|Triber', 'captur|duster|fluence|kiger|koleos|kwid|lodgy|pulse|scala|triber'),
  ('nissan', 'Evalia|GT-R|Kicks|Magnite|Micra|Sunny|Teana|Terrano|X-Trail', 'evalia|gt-r|kicks|magnite|micra|sunny|teana|terrano|x-trail'),
  ('mg', 'Astor|Comet EV|Gloster|Hector|Hector Plus|Windsor EV|ZS EV', 'astor|comet-ev|gloster|hector|hector-plus|windsor-ev|zs-ev'),
  ('jeep', 'Compass|Grand Cherokee|Meridian|Wrangler', 'compass|grand-cherokee|meridian|wrangler'),
  ('citroen', 'Basalt|C3|C3 Aircross|C5 Aircross|eC3', 'basalt|c3|c3-aircross|c5-aircross|ec3'),
  ('isuzu', 'D-Max|D-Max V-Cross|MU-7|MU-X', 'd-max|d-max-v-cross|mu-7|mu-x'),
  ('byd', 'Atto 3|e6|eMAX 7|Seal|Sealion 7', 'atto-3|e6|emax-7|seal|sealion-7'),
  ('chevrolet', 'Aveo|Beat|Captiva|Cruze|Enjoy|Optra|Sail|Spark|Tavera|Trailblazer', 'aveo|beat|captiva|cruze|enjoy|optra|sail|spark|tavera|trailblazer'),
  ('fiat', 'Avventura|Linea|Palio|Punto', 'avventura|linea|palio|punto'),
  ('datsun', 'GO|GO Plus|redi-GO', 'go|go-plus|redi-go'),
  ('mitsubishi', 'Cedia|Lancer|Montero|Outlander|Pajero|Pajero Sport', 'cedia|lancer|montero|outlander|pajero|pajero-sport'),
  ('force-motors', 'Gurkha|One', 'gurkha|one'),
  ('hindustan-motors', 'Ambassador|Contessa', 'ambassador|contessa'),
  ('vinfast', 'VF 6|VF 7', 'vf-6|vf-7'),
  ('mercedes-benz', 'A-Class|AMG GT|B-Class|C-Class|CLA|CLS|E-Class|EQB|EQE|EQS|G-Class|GL-Class|GLA|GLB|GLC|GLE|GLS|M-Class|Maybach S-Class|S-Class|SL|V-Class', 'a-class|amg-gt|b-class|c-class|cla|cls|e-class|eqb|eqe|eqs|g-class|gl-class|gla|glb|glc|gle|gls|m-class|maybach-s-class|s-class|sl|v-class'),
  ('bmw', '1 Series|2 Series Gran Coupe|3 Series|3 Series Gran Turismo|5 Series|6 Series Gran Turismo|7 Series|i4|i5|i7|iX|iX1|M2|M3|M4|M5|M8|X1|X3|X4|X5|X6|X7|XM|Z4', '1-series|2-series-gran-coupe|3-series|3-series-gran-turismo|5-series|6-series-gran-turismo|7-series|i4|i5|i7|ix|ix1|m2|m3|m4|m5|m8|x1|x3|x4|x5|x6|x7|xm|z4'),
  ('audi', 'A3|A4|A5|A6|A8 L|e-tron|e-tron GT|Q2|Q3|Q3 Sportback|Q5|Q7|Q8|Q8 e-tron|R8|RS5|RS7|RS Q8|S4|S5 Sportback|TT', 'a3|a4|a5|a6|a8-l|e-tron|e-tron-gt|q2|q3|q3-sportback|q5|q7|q8|q8-e-tron|r8|rs5|rs7|rs-q8|s4|s5-sportback|tt'),
  ('volvo', 'C40 Recharge|EX30|S60|S80|S90|V40|V90 Cross Country|XC40|XC40 Recharge|XC60|XC90', 'c40-recharge|ex30|s60|s80|s90|v40|v90-cross-country|xc40|xc40-recharge|xc60|xc90'),
  ('jaguar', 'F-Pace|F-Type|I-Pace|XE|XF|XJ', 'f-pace|f-type|i-pace|xe|xf|xj'),
  ('land-rover', 'Defender|Discovery|Discovery Sport|Freelander 2|Range Rover|Range Rover Evoque|Range Rover Sport|Range Rover Velar', 'defender|discovery|discovery-sport|freelander-2|range-rover|range-rover-evoque|range-rover-sport|range-rover-velar'),
  ('lexus', 'ES|LC|LM|LS|LX|NX|RX', 'es|lc|lm|ls|lx|nx|rx'),
  ('porsche', '718 Boxster|718 Cayman|911|Cayenne|Cayenne Coupe|Macan|Panamera|Taycan', '718-boxster|718-cayman|911|cayenne|cayenne-coupe|macan|panamera|taycan'),
  ('mini', 'Clubman|Cooper|Cooper S|Countryman', 'clubman|cooper|cooper-s|countryman'),
  ('tesla', 'Model Y', 'model-y'),
  ('lamborghini', 'Aventador|Gallardo|Huracán|Revuelto|Temerario|Urus', 'aventador|gallardo|huracan|revuelto|temerario|urus'),
  ('ferrari', '12Cilindri|296 GTB|458 Italia|488 GTB|812 Superfast|California T|F8 Tributo|Portofino|Purosangue|Roma|SF90 Stradale', '12cilindri|296-gtb|458-italia|488-gtb|812-superfast|california-t|f8-tributo|portofino|purosangue|roma|sf90-stradale'),
  ('bentley', 'Bentayga|Continental GT|Flying Spur|Mulsanne', 'bentayga|continental-gt|flying-spur|mulsanne'),
  ('rolls-royce', 'Cullinan|Dawn|Ghost|Phantom|Spectre|Wraith', 'cullinan|dawn|ghost|phantom|spectre|wraith'),
  ('aston-martin', 'DB11|DB12|DBS|DBX|Rapide|Vantage', 'db11|db12|dbs|dbx|rapide|vantage'),
  ('maserati', 'Ghibli|GranTurismo|Grecale|Levante|MC20|Quattroporte', 'ghibli|granturismo|grecale|levante|mc20|quattroporte'),
  ('mclaren', '720S|750S|Artura|GT', '720s|750s|artura|gt'),
  ('lotus', 'Eletre|Emira', 'eletre|emira')
) v(brand, names, slugs)
join public.car_brands b on b.slug = v.brand
cross join lateral unnest(string_to_array(v.names, '|'), string_to_array(v.slugs, '|')) m(name, slug)
on conflict (brand_id, slug) do nothing;

-- Every car is offered now. Years still come only from cars and products that have them.
drop function public.vehicle_options();
create function public.vehicle_options() returns table (brand_name text, brand_slug text, model_name text, model_slug text, year_from int, year_to int, is_luxury boolean)
language sql stable security definer set search_path = '' as $$
  select b.name, b.slug, m.name, m.slug, m.year_from, m.year_to, b.is_luxury
  from public.car_brands b left join public.car_models m on m.brand_id = b.id
  union
  select b.name, b.slug, m.name, m.slug, coalesce(x.year_from, m.year_from), coalesce(x.year_to, m.year_to), b.is_luxury
  from public.product_compatibility x
  join public.car_brands b on b.id = x.brand_id left join public.car_models m on m.id = x.model_id
  where app.product_is_public(x.product_id)
  order by 1, 3;
$$;
revoke all on function public.vehicle_options() from public;
grant execute on function public.vehicle_options() to anon, authenticated, service_role;
