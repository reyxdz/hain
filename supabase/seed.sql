-- Two sample restaurants for development and tests. Fictional.

insert into restaurants (id, slug, name, accent_color, handover, is_vat_registered) values
  ('a0000000-0000-4000-8000-000000000000', 'kape-alon', 'Kape Alon', '#1F4E5F', 'table', true),
  ('b0000000-0000-4000-8000-000000000000', 'manok-sa-kanto', 'Manok sa Kanto', '#C2410C', 'number', false);

insert into dining_tables (restaurant_id, label)
select r.id, n::text from restaurants r, generate_series(1, 8) n;

insert into menu_categories (id, restaurant_id, name, position) values
  ('a1000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000000', 'Coffee', 1),
  ('a1000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000000', 'All-day breakfast', 2),
  ('b1000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000000', 'Chicken', 1),
  ('b1000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000000', 'Drinks', 2);

insert into menu_items (id, restaurant_id, category_id, name, description, price_centavos, is_sold_out, position, photo_url) values
  ('a2000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000000', 'a1000000-0000-4000-8000-000000000001', 'Spanish latte', 'Espresso, milk and condensed milk', 16500, false, 1, '/samples/spanish-latte.svg'),
  ('a2000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000000', 'a1000000-0000-4000-8000-000000000001', 'Americano', 'Double espresso and water', 12000, false, 2, '/samples/americano.svg'),
  ('a2000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000000000', 'a1000000-0000-4000-8000-000000000002', 'Tapsilog', 'Beef tapa, garlic rice and egg', 22000, false, 1, '/samples/tapsilog.svg'),
  ('a2000000-0000-4000-8000-000000000004', 'a0000000-0000-4000-8000-000000000000', 'a1000000-0000-4000-8000-000000000002', 'Ube pandesal', 'Three warm rolls with cheese', 9500, true, 2, '/samples/ube-pandesal.svg'),
  ('b2000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000000', 'b1000000-0000-4000-8000-000000000001', 'Chicken inasal', 'Grilled leg quarter with rice', 15900, false, 1, '/samples/chicken-inasal.svg'),
  ('b2000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000000', 'b1000000-0000-4000-8000-000000000002', 'Calamansi juice', 'Freshly squeezed', 5500, false, 1, '/samples/calamansi-juice.svg');

insert into option_groups (id, restaurant_id, menu_item_id, name, min_choices, max_choices, position) values
  ('a3000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000000', 'a2000000-0000-4000-8000-000000000001', 'Size', 1, 1, 1),
  ('a3000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000000', 'a2000000-0000-4000-8000-000000000001', 'Add-ons', 0, 2, 2),
  ('b3000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000000', 'b2000000-0000-4000-8000-000000000001', 'Add-ons', 0, 1, 1);

insert into options (restaurant_id, option_group_id, name, price_centavos, position) values
  ('a0000000-0000-4000-8000-000000000000', 'a3000000-0000-4000-8000-000000000001', 'Regular', 0, 1),
  ('a0000000-0000-4000-8000-000000000000', 'a3000000-0000-4000-8000-000000000001', 'Large', 3000, 2),
  ('a0000000-0000-4000-8000-000000000000', 'a3000000-0000-4000-8000-000000000002', 'Extra shot', 4000, 1),
  ('a0000000-0000-4000-8000-000000000000', 'a3000000-0000-4000-8000-000000000002', 'Oat milk', 4500, 2),
  ('b0000000-0000-4000-8000-000000000000', 'b3000000-0000-4000-8000-000000000001', 'Extra rice', 2500, 1);
