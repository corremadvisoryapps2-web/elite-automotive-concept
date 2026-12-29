-- "Find Your Fit" and "Build Your Car" become one: the homepage section is now the first step of Build Your Car.
-- Only texts that were never changed in the admin panel are replaced.
update public.page_sections set label = 'Build your car: choose your car' where page = 'home' and key = 'finder';
update public.page_sections set heading = 'Build Your Car.' where page = 'home' and key = 'finder' and heading = 'Find Your Fit.';
update public.page_sections set body = 'See the parts that fit your car, how they could look on it and what they could cost.' where page = 'home' and key = 'finder' and body = 'Contact our team to confirm compatibility with your vehicle.';
update public.page_sections set cta_label = 'Show My Car', cta_href = '/build-your-car' where page = 'home' and key = 'finder' and cta_label = 'Show Parts';
update public.page_sections set cta2_label = 'Build Your Car', cta2_href = '/build-your-car' where page = 'home' and key = 'hero' and cta2_href = '#find-your-fit';
