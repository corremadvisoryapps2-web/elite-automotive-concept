-- Starting content supplied by the business owner. Everything here can be edited in the admin panel.

insert into public.roles values
  ('super_admin', 'Super Admin', 'Full access to every module and setting.'),
  ('catalogue_manager', 'Catalogue Manager', 'Products, stock, media and reviews, subject to the permissions ticked.');

insert into public.permissions (id, name, description, sort_order) values
  ('products',   'Products',            'Add, edit, publish, archive and delete products.', 1),
  ('stock',      'Stock status',        'Change stock status from the product list.', 2),
  ('media',      'Photos and videos',   'Upload, replace and delete media.', 3),
  ('reviews',    'Customer reviews',    'Approve, reject, hide and reply to reviews.', 4),
  ('categories', 'Categories',          'Add, edit, reorder and hide categories.', 5),
  ('vehicles',   'Car brands & models', 'Manage the vehicle list used for compatibility.', 6),
  ('gallery',    'Gallery',             'Manage gallery photographs and videos.', 7),
  ('content',    'Page content & FAQs', 'Edit homepage, About, Contact and FAQ text.', 8),
  ('analytics',  'Analytics',           'See visitor, product view and contact click numbers.', 9),
  ('settings',   'Website settings',    'Change contact details, logo and policies.', 10);

insert into public.role_permissions (role_id, permission_id, is_default)
select 'catalogue_manager', id, id in ('products', 'stock', 'media', 'reviews') from public.permissions;

-- ───────────── Illustrations used until real photographs are uploaded ─────────────
insert into public.media (id, kind, path, widths, width, height, mime, title, alt) values
  ('00000000-0000-4000-a000-000000000001', 'image', '/illustrations/hero',      '{640,1200,1920}', 1920, 1080, 'image/webp', 'Illustration: hero',      'Alloy wheel with a red brake caliper lit in electric blue'),
  ('00000000-0000-4000-a000-000000000002', 'image', '/illustrations/exterior',  '{480,960,1600}',  1600, 1200, 'image/webp', 'Illustration: exterior',  'Carbon-look rear wing lit in electric blue'),
  ('00000000-0000-4000-a000-000000000003', 'image', '/illustrations/exhaust',   '{480,960,1600}',  1600, 1200, 'image/webp', 'Illustration: exhaust',   'Pair of polished exhaust tips'),
  ('00000000-0000-4000-a000-000000000004', 'image', '/illustrations/interior',  '{480,960,1600}',  1600, 1200, 'image/webp', 'Illustration: interior',  'Flat-bottom sports steering wheel'),
  ('00000000-0000-4000-a000-000000000005', 'image', '/illustrations/universal', '{480,960,1600}',  1600, 1200, 'image/webp', 'Illustration: universal', 'Tyre with white sidewall lettering');

-- ───────────── Categories ─────────────
insert into public.categories (name, slug, description, cta_label, media_id, sort_order) values
  ('Exterior Styling', 'exterior-styling', 'Give your car a bold and distinctive road presence with our collection of bumpers, full body kits, splitters and spoilers.', 'Explore Exterior Styling', '00000000-0000-4000-a000-000000000002', 1),
  ('Exhaust and Performance', 'exhaust-and-performance', 'Explore single-tip and dual-tip exhausts, remote-controlled valvetronic exhaust valve kits and air filters.', 'Explore Performance', '00000000-0000-4000-a000-000000000003', 2),
  ('Interior Accessories', 'interior-accessories', 'Transform your driving space with premium steering wheels, gear knobs and interior styling accessories.', 'Explore Interiors', '00000000-0000-4000-a000-000000000004', 3),
  ('Universal Accessories', 'universal-accessories', 'Discover versatile ABS automotive accessories and styling products designed for a range of vehicles, subject to compatibility.', 'Explore Accessories', '00000000-0000-4000-a000-000000000005', 4);

insert into public.categories (parent_id, name, slug, description, sort_order)
select p.id, v.name, v.slug, v.description, v.sort_order from (values
  ('exterior-styling', 'Car Bumpers', 'car-bumpers', 'Transform your car''s exterior with sporty and distinctive bumper designs that enhance its visual presence.', 1),
  ('exterior-styling', 'Full Car Body Kits', 'full-car-body-kits', 'Completely redefine your vehicle''s appearance with coordinated exterior styling upgrades.', 2),
  ('exterior-styling', 'Splitters', 'splitters', 'Enhance your car''s front-end styling with aggressive, sporty splitter designs.', 3),
  ('exterior-styling', 'Spoilers', 'spoilers', 'Add a performance-inspired character to your vehicle with our collection of spoilers.', 4),
  ('exhaust-and-performance', 'Dual-Tip Exhausts', 'dual-tip-exhausts', 'Explore sporty dual-tip exhaust options that add a distinctive finish to your vehicle''s rear profile.', 1),
  ('exhaust-and-performance', 'Single-Tip Exhausts', 'single-tip-exhausts', 'Achieve a clean and sporty exhaust appearance with our range of single-tip exhaust options.', 2),
  ('exhaust-and-performance', 'Valvetronic Exhaust Valve Kits', 'valvetronic-exhaust-valve-kits', 'Explore remote-controlled exhaust valve kits that allow adjustable exhaust flow and sound on compatible setups.', 3),
  ('exhaust-and-performance', 'Remote-Controlled Exhaust Valve Kits', 'remote-controlled-exhaust-valve-kits', 'Remote-controlled valve kits for adjustable exhaust flow and sound on compatible setups.', 4),
  ('exhaust-and-performance', 'Air Filters', 'air-filters', 'Explore performance-oriented air filter options for compatible vehicle configurations.', 5),
  ('interior-accessories', 'BMW Steering Wheels', 'bmw-steering-wheels', 'Upgrade your driving space with premium steering wheel designs for compatible BMW models.', 1),
  ('interior-accessories', 'Gear Knobs', 'gear-knobs', 'Add a personalised touch to your car''s interior with stylish gear knob designs.', 2),
  ('universal-accessories', 'Tyre Stickers', 'tyre-stickers', 'Give your wheels a distinctive motorsport-inspired appearance.', 1),
  ('universal-accessories', 'Universal ABS Accessories', 'universal-abs-accessories', 'Discover versatile ABS automotive styling accessories for a variety of vehicle applications.', 2)
) v(parent, name, slug, description, sort_order) join public.categories p on p.slug = v.parent;

-- ───────────── Homepage, About and Contact text ─────────────
insert into public.page_sections (page, key, label, heading, body, items, cta_label, cta_href, cta2_label, cta2_href, media_id, sort_order) values
('home', 'announcement', 'Announcement bar', '', 'PAN India Shipping | COD Available | 1,000+ Orders Shipped Across India', '[]', '', '', '', '', null, 1),
('home', 'hero', 'Hero banner', E'BEYOND STOCK.\nBEYOND ORDINARY.', E'Transform your driving experience with premium imported automotive accessories, performance-oriented upgrades and distinctive styling solutions.\n\nFrom aggressive body kits and sporty exhaust systems to refined interior accessories, discover everything you need to make your car truly yours.', '[]', 'Explore Products', '/products', 'Contact Us', '#contact', '00000000-0000-4000-a000-000000000001', 2),
('home', 'trust', 'Trust indicators', '', '', '[{"icon":"package","title":"1,000+ Orders Shipped"},{"icon":"truck","title":"PAN India Delivery"},{"icon":"banknote","title":"COD Available"},{"icon":"shield","title":"Assured Quality"},{"icon":"globe","title":"Imported Accessories"}]', '', '', '', '', null, 3),
('home', 'collection', 'Explore our collection', 'Upgrade Your Ride', E'Your car is more than just a mode of transportation. It is an expression of your personality.\n\nAt Elite Automotive Concepts, we bring together a carefully selected range of imported automotive accessories for enthusiasts who appreciate distinctive styling, quality and performance-oriented upgrades.', '[]', '', '', '', '', null, 4),
('home', 'featured', 'Featured products', 'Discover Our Featured Products', 'Explore our selection of automotive upgrades. Discover product specifications, photographs, videos and customer reviews before connecting with our team.', '[]', 'View All Products', '/products', '', '', null, 5),
('home', 'finder', 'Find accessories for your car', 'Find the Perfect Upgrade for Your Car', 'Discover accessories suitable for your vehicle by selecting your car''s brand, model and manufacturing year.', '[]', 'Find Products', '/products', '', '', null, 6),
('home', 'why', 'Why choose us', 'Driven by Passion. Defined by Quality.', '', '[{"icon":"globe","title":"Imported Automotive Accessories","text":"Explore a curated collection of imported automotive accessories and performance-oriented products."},{"icon":"shield","title":"Assured Quality","text":"We prioritise product quality and customer satisfaction across our collection."},{"icon":"truck","title":"PAN India Delivery","text":"Get your favourite automotive accessories delivered across India, subject to delivery serviceability."},{"icon":"banknote","title":"Cash on Delivery","text":"Enjoy convenient payment options, including COD on eligible orders."},{"icon":"package","title":"1,000+ Orders Shipped","text":"Join a growing community of automotive enthusiasts who have trusted us with their car upgrades."},{"icon":"headset","title":"Personalised Product Assistance","text":"Connect directly with our team for product recommendations, compatibility information, pricing and availability."}]', '', '', '', '', null, 7),
('home', 'gallery', 'Product videos and gallery', 'See the Upgrade. Experience the Difference.', E'Explore product demonstrations, installation videos, exhaust sound previews and automotive transformations.\n\nDiscover how the right accessories can redefine the look and character of your vehicle.', '[]', 'Explore Gallery', '/gallery', '', '', null, 8),
('home', 'reviews', 'Customer reviews', 'What Our Customers Say', E'Real experiences from automotive enthusiasts across India.\n\nExplore customer ratings, product reviews and photographs shared by our community.', '[]', '', '', '', '', null, 9),
('home', 'contact', 'Contact call-to-action', 'Ready to Redefine Your Ride?', E'Whether you have a specific product in mind or need help finding the right accessory for your vehicle, our team is here to assist you.\n\nConnect with us for product availability, pricing, compatibility and delivery information.', '[]', '', '', '', '', null, 10),
('about', 'intro', 'Introduction', 'Driven by Passion. Defined by Quality.', E'Elite Automotive Concepts is an Indian proprietorship firm specialising in the distribution of imported automotive accessories, performance-oriented upgrades and universal car styling products.\n\nBuilt around a passion for automobiles and personalisation, we aim to make distinctive automotive accessories accessible to car enthusiasts across India.\n\nOur product portfolio includes bumpers, full car body kits, steering wheels, exhaust systems, valvetronic exhaust valve kits, spoilers, splitters, air filters, gear knobs, tyre stickers and universal ABS accessories.\n\nWith over 1,000 orders shipped across India, we continue to build relationships with customers who share our enthusiasm for automotive styling and upgrades.', '[]', '', '', '', '', null, 1),
('about', 'mission', 'Mission', 'Our Mission', 'To provide automotive enthusiasts with quality accessories that allow them to personalise their vehicles and express their individual style.', '[]', '', '', '', '', null, 2),
('about', 'vision', 'Vision', 'Our Vision', 'To become a trusted name in India''s automotive accessories market, recognised for our product range, quality, customer service and accessibility.', '[]', '', '', '', '', null, 3),
('about', 'commitment', 'Commitment', 'Our Commitment', 'At Elite Automotive Concepts, we believe every vehicle has the potential to stand out.', '[{"icon":"shield","title":"Assured product quality"},{"icon":"globe","title":"Carefully selected imported accessories"},{"icon":"truck","title":"PAN India shipping"},{"icon":"banknote","title":"Cash on delivery on eligible orders"},{"icon":"info","title":"Transparent product information"},{"icon":"headset","title":"Personalised customer assistance"}]', '', '', '', '', null, 4),
('about', 'closing', 'Closing line', 'Your Car. Your Style. Your Statement.', '', '[]', 'Explore Products', '/products', '', '', null, 5),
('contact', 'intro', 'Introduction', 'Let''s Talk About Your Next Upgrade', 'Looking for the perfect accessory for your vehicle? Our team is here to assist you with product recommendations, pricing, compatibility, availability and delivery information.', '[]', '', '', '', '', null, 1);

insert into public.faqs (question, answer, sort_order) values
  ('Do you deliver across India?', 'Yes, Elite Automotive Concepts offers PAN India shipping, subject to delivery serviceability.', 1),
  ('Is cash on delivery available?', 'Yes, COD is available on eligible orders. Contact our team to confirm availability.', 2),
  ('How can I place an order?', 'Explore our product catalogue and contact our team through WhatsApp, Instagram or phone to complete your purchase.', 3),
  ('How can I check product prices?', 'Click the Contact Us button on the product page to enquire about pricing.', 4),
  ('How do I know if a product fits my car?', 'Share your car''s brand, model, variant and manufacturing year with our team to confirm compatibility.', 5),
  ('Are your products imported?', 'We specialise in the distribution of imported automotive accessories.', 6),
  ('Can I submit a product review?', 'Yes, customers can submit ratings, written reviews and photographs on individual product pages.', 7),
  ('What if a product is out of stock?', 'Contact our team to enquire about restock availability.', 8),
  ('Do products require professional installation?', 'Installation requirements vary by product. Contact our team for product-specific guidance.', 9);

insert into public.site_settings (id, footer_description) values
  (1, 'Elite Automotive Concepts is a distributor of imported automotive accessories, performance-oriented products and car styling solutions, serving automotive enthusiasts across India.');

insert into public.gallery_categories (name, slug, sort_order) values
  ('Product Demonstrations', 'product-demonstrations', 1), ('Exhaust Sound', 'exhaust-sound', 2),
  ('Installation', 'installation', 3), ('Before & After', 'before-and-after', 4), ('Customer Vehicles', 'customer-vehicles', 5);

-- ───────────── Policy templates: unpublished until the owner answers every marked point ─────────────
insert into public.policy_pages (slug, title, body) values
('shipping-policy', 'Shipping Policy', $md$## Where we deliver

Elite Automotive Concepts offers PAN India shipping, subject to delivery serviceability at your PIN code.

## Dispatch and delivery times

[OWNER TO CONFIRM: how long orders take to be dispatched, and typical delivery times by region]

## Shipping charges

[OWNER TO CONFIRM: whether shipping is free, flat-rate or calculated by weight and location]

## Cash on Delivery

COD is available on eligible orders. Contact our team to confirm availability for your order.

[OWNER TO CONFIRM: COD eligibility, order value limits, advance payment and any COD charges]

## Damaged or missing parcels

[OWNER TO CONFIRM: what the customer should do, how quickly they must report it, and whether an unboxing video is needed]

## Contact

For delivery questions, reach us through the [Contact Us](/contact) page.$md$),
('return-and-refund-policy', 'Return and Refund Policy', $md$## Return eligibility

[OWNER TO CONFIRM: whether returns are accepted, the time limit, and the condition items must be in]

## Items that cannot be returned

[OWNER TO CONFIRM: for example installed, painted, modified or custom-ordered products]

## Wrong, damaged or defective products

[OWNER TO CONFIRM: how to report the problem, the proof required and the time limit]

## Refunds

[OWNER TO CONFIRM: refund method, processing time and any deductions, including for COD orders]

## Cancellations

[OWNER TO CONFIRM: when an order can be cancelled and any charges that apply]

## Contact

To raise a return request, reach us through the [Contact Us](/contact) page.$md$),
('privacy-policy', 'Privacy Policy', $md$This policy explains what information Elite Automotive Concepts collects through this website and how it is used.

## Information you give us

- **Product reviews:** your name, email address, rating, review text, and, if you choose to add them, your car details and photographs. Your name, review, car details and photographs may be shown publicly after approval. Your email address is never shown publicly.
- **Enquiries:** when you contact us through WhatsApp, Instagram or phone, the conversation takes place on those services and is subject to their own privacy policies.

## Information collected automatically

We count visits, product views and contact button clicks so we can improve the website. This uses an anonymous code that changes every day. We do not store your IP address for this purpose.

If Google Analytics is enabled, it only runs after you accept analytics cookies.

## How we use information

We use it to publish and moderate reviews, answer enquiries, prevent spam and understand which products interest visitors.

## Who we share it with

We use service providers to host the website and store its data. [OWNER TO CONFIRM: any courier, payment, marketing or other partners who receive customer details]

## How long we keep it

[OWNER TO CONFIRM: how long reviews, enquiries and order details are kept]

## Your choices

You can ask us to correct or delete your information, or withdraw your consent, by contacting us.

[OWNER TO CONFIRM: name and contact details of the person responsible for privacy requests]$md$),
('terms-and-conditions', 'Terms and Conditions', $md$## About this website

This website is a product catalogue operated by Elite Automotive Concepts, an Indian proprietorship firm. Orders are not placed or paid for on this website. They are confirmed directly with our team.

## Product information

We aim to keep photographs, descriptions and availability accurate. Colours and finishes may look different on your screen. Please confirm price, availability and compatibility with our team before ordering.

## Compatibility and installation

Share your car's brand, model, variant and manufacturing year with our team before ordering. We recommend installation by a qualified professional.

## Road use

Rules on vehicle modifications vary. You are responsible for checking that a product and its installation comply with the laws and regulations that apply to your vehicle.

## Orders, pricing and payment

[OWNER TO CONFIRM: how orders are confirmed, accepted payment methods, and taxes or invoices]

## Warranty

[OWNER TO CONFIRM: whether any warranty applies and what it covers]

## Limitation of liability

[OWNER TO CONFIRM: wording approved by your legal adviser]

## Reviews

By submitting a review you confirm that it reflects your own experience and allow us to display it on this website. We may reject or hide reviews that are abusive, misleading or unrelated to the product.

## Governing law

[OWNER TO CONFIRM: the city and state whose courts have jurisdiction]$md$);
