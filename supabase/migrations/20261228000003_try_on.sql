-- "Explore the Machine" becomes "See It on Your Car". The section keeps its key, so its place and its on/off switch stay as they are.
update public.page_sections set label = 'See it on your car', heading = 'See It on Your Car.', body = 'Choose a part, add a photo of your car and see a preview. For exhausts you can hear a real recording too.'
where page = 'home' and key = 'machine';

-- The privacy text says what happens to these photos. Changes nothing else in it, and leaves it unpublished if it is.
update public.policy_pages set body = replace(body, E'\n\n## Information collected automatically', E'\n- **Photos for "See It on Your Car":** when you ask for a preview, your photo is sent through our hosting provider to an artificial intelligence service, which makes the picture. We do not store your photo or the preview on our website.\n\n## Information collected automatically')
where slug = 'privacy-policy' and body not like '%See It on Your Car%';
