-- Optional. Search texts of 2 January 2027 for four products, from the keyword study of that day.
-- Read it first, then run it once in the SQL editor of Supabase. A text is only changed while it is still
-- word for word the old one: whatever was edited in SGT Admin stays. Nothing is deleted. The website shows
-- the new texts within five minutes. Google shows them after it has read the pages again.
--
-- Why: 'supplier', 'plant' and 'sales' are words people search with (see the report). 'Manufacturer' is left
-- out of the industrial RO texts because the website says we supply, install and service. If you do build
-- the plants yourselves, skip the two industrial-ro lines.

begin;

update public.products set seo_title = 'Commercial RO Plant Supplier in Ahmedabad & Gandhinagar'
  where slug = 'commercial-ro' and seo_title = 'Commercial RO Plant 50-500 LPH, Gandhinagar & Ahmedabad';
update public.products set seo_title = 'Industrial RO Plant Supplier, 500 to 50,000 LPH, Gujarat'
  where slug = 'industrial-ro' and seo_title = 'Industrial RO Plant Manufacturer in Ahmedabad & Gandhinagar';
update public.products set seo_description = 'Industrial RO plants from 500 to 50,000 LPH for Ahmedabad, Gandhinagar and Gujarat, with PLC automation, for pharma, food, chemical and textile units, plus AMC.'
  where slug = 'industrial-ro' and seo_description = 'Manufacturer of industrial RO plants from 500 to 50,000 LPH in Gujarat, with PLC automation, for pharma, food, chemical and textile units. Installation and AMC.';
update public.products set seo_title = 'Water Softener Plant Supplier in Ahmedabad & Gandhinagar'
  where slug = 'water-softener' and seo_title = 'Water Softener for Home & Industry, Ahmedabad & Gandhinagar';
update public.products set seo_title = 'Pressure Booster Pump Sales in Gandhinagar & Ahmedabad'
  where slug = 'pressure-pump' and seo_title = 'Pressure Booster Pumps for Homes, Gandhinagar & Ahmedabad';

commit;
