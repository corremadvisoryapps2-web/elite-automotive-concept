-- "Explore the Machine" becomes "Build Your Car". The section keeps its key, so its place and its on/off switch stay as they are.
-- Run this together with switching on CAR_STUDIO=on.
update public.page_sections set label = 'Build your car', heading = 'Build Your Car.', body = 'Choose your car and colour, add a part and see how it could look.'
where page = 'home' and key = 'machine';
