-- Optional. Brings the texts of 31 December 2026 (search words, product and service texts, questions, PIN code)
-- into a database that was filled before that day. Read it first, then run it once in the SQL editor of Supabase.
-- A text is only changed while it is still word for word the old one: whatever was edited in SGT Admin stays.
-- Nothing is deleted. Afterwards press "Save changes" once under Website Settings, so visitors see it at once.

begin;

-- site_settings
update public.site_settings set postal_code = '382419'
  where id = true and postal_code = '382421';

-- page_seo
update public.page_seo set title = 'RO Plant & Water Softener Supplier in Ahmedabad & Gandhinagar'
  where path = '/' and title = 'RO Plant & Water Softener Supplier in Gandhinagar, Ahmedabad';
update public.page_seo set description = 'RO plants, water softeners and pressure pumps for homes, businesses and industry in Ahmedabad, Gandhinagar and Gujarat. Supply, installation, repair and AMC.'
  where path = '/' and description = 'Shubh Global Trade supplies, installs and services RO plants, water softeners and pressure pumps in Gandhinagar, Ahmedabad and across Gujarat.';
update public.page_seo set title = 'RO Plants, Water Softeners & Pumps, 10 to 50,000 LPH, Gujarat'
  where path = '/products' and title = 'Water Treatment Plants: RO & Softeners, 10 to 50,000 LPH';
update public.page_seo set title = 'Water Treatment Services in Ahmedabad & Gandhinagar'
  where path = '/services' and title = 'RO, Softener & Pump Services in Gandhinagar';
update public.page_seo set description = 'Installation, repair and maintenance of RO systems, water softeners and pressure pumps in Ahmedabad and Gandhinagar, with yearly contracts (AMC).'
  where path = '/services' and description = 'Installation, repair and maintenance of RO systems, water softeners and pressure pumps in Gandhinagar and Ahmedabad, with AMC for RO and softeners.';
update public.page_seo set description = 'Shubh Global Trade is a water treatment company in Sargasan, Gandhinagar. Since 2009, for homes, schools, hospitals and industry. GeM registered seller.'
  where path = '/about' and description = 'Shubh Global Trade is a water treatment company in Sargasan, Gandhinagar. Working since 2009 with homes, schools, hospitals and industry in Gujarat.';
insert into public.page_seo (path, title, description) values
  ('/ahmedabad', 'Water Treatment Plants & RO Service in Ahmedabad, Gujarat', 'Industrial and commercial RO plants, water softeners, purifier service and AMC in Ahmedabad. Site survey, installation and repair. Narmada or borewell water.')
on conflict do nothing;
insert into public.page_seo (path, title, description) values
  ('/gandhinagar', 'RO Plant, RO Service & Water Softener in Gandhinagar', 'Visit our water treatment shop in Sargasan, Gandhinagar. RO plants, purifier service, softeners and pumps, also in Kudasan and Vavol, and what the water is like.')
on conflict do nothing;

-- services
update public.services set description = 'We survey your site, plan the capacity and install commercial RO plants of 50 to 500 LPH and industrial RO plants of 500 to 50,000 LPH.

After installation we can look after the plant with servicing, filter changes and preventive checks. This can be arranged as an annual maintenance contract (AMC).

Is your present plant giving less water, or is the TDS rising? Tell us its capacity and what has changed.'
  where id = '00000000-0000-4000-8000-000000000022' and description = 'We survey your site, plan the capacity and install commercial and industrial RO plants.

After installation we can look after the plant with servicing, filter changes and preventive checks. This can be arranged as an annual maintenance contract (AMC).

Is your present plant giving less water, or is the TDS rising? Tell us its capacity and what has changed.';

-- products
update public.products set description = 'A commercial RO plant gives your restaurant, hotel, office, school or clinic its own purified water for drinking and cooking.

The water passes through several filtering stages and an RO membrane, which reduces dissolved salts (TDS). The unit is compact, easy to reach for maintenance, and has auto shut-off protection.

Sizes run from 50 to 500 litres per hour (LPH). We have installed systems of 50, 100 and 120 LPH together with a water cooler, so that people take cold, purified water from one place. If you need more than 500 LPH, look at our industrial RO plants.'
  where id = '00000000-0000-4000-8000-000000000031' and description = 'A commercial RO plant gives your restaurant, hotel, office, school or clinic its own purified water for drinking and cooking.

The water passes through several filtering stages and an RO membrane, which reduces dissolved salts (TDS). The unit is compact, easy to reach for maintenance, and has auto shut-off protection.

Sizes run from 50 to 500 litres per hour (LPH). If you need more than 500 LPH, look at our industrial RO plants.';
update public.products set faqs = '[{"question":"What size do I need?","answer":"Divide the litres you use in a day by the hours the system will run. For example, 2,000 litres over 10 hours needs 200 LPH."},{"question":"Will some water be rejected?","answer":"Yes, as with any RO system. The listed recovery is 50 to 75%, so from 100 litres fed in you get about 50 to 75 litres of purified water."},{"question":"What will it cost to run?","answer":"Mainly electricity (0.5 to 2 kW listed), replacement filters and membranes, and servicing. How often parts need changing depends on your water and daily use."},{"question":"Should my water be tested first?","answer":"It helps. Dissolved salts (TDS) and hardness affect which system and pre-treatment suit you. We can test your water for hardness."},{"question":"Can it be combined with a water cooler?","answer":"Yes. We have installed RO systems with water coolers of 80 and 150 litres. You can see photos of them under Our Work."}]'::jsonb
  where id = '00000000-0000-4000-8000-000000000031' and faqs = '[{"question":"What size do I need?","answer":"Divide the litres you use in a day by the hours the system will run. For example, 2,000 litres over 10 hours needs 200 LPH."},{"question":"Will some water be rejected?","answer":"Yes, as with any RO system. The listed recovery is 50 to 75%, so from 100 litres fed in you get about 50 to 75 litres of purified water."},{"question":"What will it cost to run?","answer":"Mainly electricity (0.5 to 2 kW listed), replacement filters and membranes, and servicing. How often parts need changing depends on your water and daily use."},{"question":"Should my water be tested first?","answer":"It helps. Dissolved salts (TDS) and hardness affect which system and pre-treatment suit you. We can test your water for hardness."},{"question":"Who looks after it after installation?","answer":"We supply, install and maintain it. Annual maintenance contracts (AMC), servicing and repairs are available."},{"question":"How are price and warranty decided?","answer":"The price depends on capacity, your water and the installation work, so we quote after hearing your need. Warranty is available and depends on the product; its terms come with your quote."}]'::jsonb;
update public.products set faqs = '[{"question":"Can the plant be built around our process?","answer":"Yes. It can be configured for your process. Tell us what the water is for, how much you need and where it comes from."},{"question":"How much water is rejected?","answer":"The listed recovery is 75 to 85%, so from 100 litres fed in you get about 75 to 85 litres of purified water. The actual figure depends on your water."},{"question":"What affects the running cost?","answer":"Electricity (5 to 50 kW listed, by plant size), pre-treatment chemicals or media where needed, membrane and filter replacement, and servicing."},{"question":"What do you need to know for a quote?","answer":"What the water is for, the litres you need in a day, the hours the plant will run and where the water comes from. A water report helps. We also survey the site before we plan the capacity."},{"question":"Do I need a softener before the RO plant?","answer":"Sometimes. Hard water leaves scale on the RO membrane, so some sites need a softener or other treatment first. Your water report and our site survey show if yours does."}]'::jsonb
  where id = '00000000-0000-4000-8000-000000000032' and faqs = '[{"question":"Can the plant be built around our process?","answer":"Yes. It can be configured for your process. Tell us what the water is for, how much you need and where it comes from."},{"question":"How much water is rejected?","answer":"The listed recovery is 75 to 85%, so from 100 litres fed in you get about 75 to 85 litres of purified water. The actual figure depends on your water."},{"question":"What affects the running cost?","answer":"Electricity (5 to 50 kW listed, by plant size), pre-treatment chemicals or media where needed, membrane and filter replacement, and servicing."},{"question":"Should my water be tested first?","answer":"It helps. Dissolved salts (TDS) and hardness affect which system and pre-treatment suit you. We can test your water for hardness."},{"question":"Who looks after it after installation?","answer":"We supply, install and maintain it. Annual maintenance contracts (AMC), servicing and repairs are available."},{"question":"How are price and warranty decided?","answer":"The price depends on capacity, your water and the installation work, so we quote after hearing your need. Warranty is available and depends on the product; its terms come with your quote."}]'::jsonb;
update public.products set faqs = '[{"question":"Is softened water safe to drink?","answer":"A softener is for scale, not purification. It does not make unsafe water drinkable. For drinking water, ask about an RO system."},{"question":"Will it remove scale that is already there?","answer":"It mainly stops new hardness from reaching your pipes and equipment. Heavy existing scale may need separate cleaning."},{"question":"What are the running costs?","answer":"Salt for regeneration, the water used in that cycle, and servicing. The amounts depend on how hard your water is and how much you use."},{"question":"What size do I need?","answer":"It depends on your peak water flow and hardness. Tell us your daily use; we can test your water for hardness first."},{"question":"When does the resin need changing?","answer":"When the hardness comes back although there is salt in the tank and the cleaning cycle runs. We test the water after the softener and replace the resin if it no longer works."}]'::jsonb
  where id = '00000000-0000-4000-8000-000000000033' and faqs = '[{"question":"Is softened water safe to drink?","answer":"A softener is for scale, not purification. It does not make unsafe water drinkable. For drinking water, ask about an RO system."},{"question":"Will it remove scale that is already there?","answer":"It mainly stops new hardness from reaching your pipes and equipment. Heavy existing scale may need separate cleaning."},{"question":"What are the running costs?","answer":"Salt for regeneration, the water used in that cycle, and servicing. The amounts depend on how hard your water is and how much you use."},{"question":"What size do I need?","answer":"It depends on your peak water flow and hardness. Tell us your daily use; we can test your water for hardness first."},{"question":"Who looks after it after installation?","answer":"We supply, install and maintain it. Annual maintenance contracts (AMC), servicing and repairs are available."},{"question":"How are price and warranty decided?","answer":"The price depends on capacity, your water and the installation work, so we quote after hearing your need. Warranty is available and depends on the product; its terms come with your quote."}]'::jsonb;
update public.products set faqs = '[{"question":"Will it keep useful minerals in the water?","answer":"The system has a TDS controller, which lets the mineral level be adjusted to suit your water."},{"question":"How do I know when to change filters?","answer":"The purifier has filter change indicators. How soon they need changing depends on your water and daily use."},{"question":"Can it be fitted under the kitchen counter?","answer":"Yes, an under-counter option is available. Tell us about your kitchen space and we will suggest the fitting."},{"question":"Does an RO purifier waste water?","answer":"Some water goes to the drain while the RO membrane works. The amount depends on your water; ask us when you enquire."}]'::jsonb
  where id = '00000000-0000-4000-8000-000000000034' and faqs = '[{"question":"Will it keep useful minerals in the water?","answer":"The system has a TDS controller, which lets the mineral level be adjusted to suit your water."},{"question":"How do I know when to change filters?","answer":"The purifier has filter change indicators. How soon they need changing depends on your water and daily use."},{"question":"Can it be fitted under the kitchen counter?","answer":"Yes, an under-counter option is available. Tell us about your kitchen space and we will suggest the fitting."},{"question":"Does an RO purifier waste water?","answer":"Some water goes to the drain while the RO membrane works. The amount depends on your water; ask us when you enquire."},{"question":"Who looks after it after installation?","answer":"We supply, install and maintain it. Annual maintenance contracts (AMC), servicing and repairs are available."},{"question":"How are price and warranty decided?","answer":"The price depends on capacity, your water and the installation work, so we quote after hearing your need. Warranty is available and depends on the product; its terms come with your quote."}]'::jsonb;
update public.products set faqs = '[{"question":"Which pump do I need for my bathroom or my home?","answer":"It depends on how many taps and showers run at the same time, the number of floors and how high the tank stands above them. Tell us these three things and we will suggest a pump."},{"question":"Where is the pump fitted?","answer":"Usually beside the roof tank, in the pipe that goes down to the taps. We look at your pipes and the electricity point before we suggest a place."},{"question":"Will a pump help if only one tap is slow?","answer":"Usually not. Check that tap first for scale or a blocked filter. A pump helps when the water is slow in the whole bathroom or on the whole floor."},{"question":"Do you also repair pumps?","answer":"Yes. We repair pressure pumps, supply spare parts and provide maintenance support."}]'::jsonb
  where id = '00000000-0000-4000-8000-000000000035' and faqs = '[]'::jsonb;

-- faqs
update public.faqs set link_label = 'About our AMC'
  where id = '00000000-0000-4000-8000-000000003006' and link_label = 'RO plant installation and AMC';
update public.faqs set link_href = '/services/amc-contract'
  where id = '00000000-0000-4000-8000-000000003006' and link_href = '/services/industrial-commercial-ro';
update public.faqs set question = 'Which water softener do I need for my home, flat or bathroom?'
  where id = '00000000-0000-4000-8000-000000003018' and question = 'Which water softener do I need for my home or flat?';
update public.faqs set answer = 'It depends on how hard your water is and how much water your home uses.

The softener treats the water for the bathrooms, the geyser and the washing machine, so less scale builds up in them. It does not purify drinking water. For that, choose a home RO purifier.

Tell us if it is for the whole home or one bathroom, and the number of people. We can test your water for hardness first. The price depends on the size and the installation work.'
  where id = '00000000-0000-4000-8000-000000003018' and answer = 'It depends on how hard your water is and how much water your home uses.

The softener treats the water for the bathrooms, the geyser and the washing machine, so less scale builds up in them. It does not purify drinking water. For that, choose a home RO purifier.

Tell us if it is a flat or a house, and the number of people and bathrooms. We can test your water for hardness first. The price depends on the size and the installation work.';
insert into public.faqs (id, question, answer, link_label, link_href, sort_order, is_published) values
  ('00000000-0000-4000-8000-000000003021', 'I use borewell water. Is it hard?', 'Often, yes, but only a test shows how hard.

The Central Ground Water Board measured a hardness of 430 to 550 mg per litre in shallow groundwater of Gandhinagar district in May 2017. The acceptable limit for drinking water in IS 10500 is 200.

We can test your water and tell you if a softener, an RO system or both make sense.', 'Softener testing, sizing and service', '/services/water-softener-service', 97, true)
on conflict do nothing;
insert into public.faqs (id, question, answer, link_label, link_href, sort_order, is_published) values
  ('00000000-0000-4000-8000-000000003020', 'Can one pressure pump serve the whole house?', 'Yes, if it is chosen for it. What counts is how many taps and showers run at the same time.

The pump usually stands beside the roof tank and pushes water to all the taps below it. For an apartment building, tell us the number of floors and flats.', 'Pressure pump sales and repair', '/services/pressure-pump-service', 165, true)
on conflict do nothing;
insert into public.faqs (id, question, answer, link_label, link_href, sort_order, is_published) values
  ('00000000-0000-4000-8000-000000003022', 'How do I get an AMC for my RO plant or softener?', 'Call us or send the form with the make, the capacity, the age and the place of your system.

We look at its condition and tell you which visits and parts the contract would include, before you decide.', 'About our AMC', '/services/amc-contract', 168, true)
on conflict do nothing;
update public.faqs set answer = 'Yes. We are a registered seller on GeM, the Government e-Marketplace.

Our seller ID is S7JQ260013985316. Send us your requirement with the capacity and the place, and we will tell you what we can offer.'
  where id = '00000000-0000-4000-8000-000000003017' and answer = 'Yes. We are a registered seller on GeM, the Government e-Marketplace.

Call us or send your requirement with the capacity and the place, and we will tell you what we can offer.';

commit;
