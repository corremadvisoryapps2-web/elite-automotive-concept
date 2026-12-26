-- The saved Google Maps link opened directions from a fixed starting point. Point it at the business listing instead.
update public.site_settings set social_links = replace(social_links::text, 'https://maps.app.goo.gl/6kz9Uz4sz17JQvLS8',
  'https://www.google.com/maps/search/?api=1&query=Elite%20Automotive%20Concepts%2C%20J-1%2C%20W.P.%20Nagar%2C%20J%20West%20Patel%20Nagar%2C%20Patel%20Nagar%2C%20New%20Delhi%2C%20Delhi%20110008')::jsonb
where id = 1;
