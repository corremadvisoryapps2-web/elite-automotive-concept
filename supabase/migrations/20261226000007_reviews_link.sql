-- "Read Them on Google" used the same fixed-start directions link. Open the business listing, which shows the reviews.
update public.page_sections set cta_href = 'https://www.google.com/maps/search/?api=1&query=Elite%20Automotive%20Concepts%2C%20J-1%2C%20W.P.%20Nagar%2C%20J%20West%20Patel%20Nagar%2C%20Patel%20Nagar%2C%20New%20Delhi%2C%20Delhi%20110008'
where page = 'home' and key = 'reviews' and cta_href = 'https://maps.app.goo.gl/6kz9Uz4sz17JQvLS8';
