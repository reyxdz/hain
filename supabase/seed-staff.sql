-- Sample staff logins for local development. Never load this into an online database.
-- owner, cashier and kitchen @kape-alon.test and @manok-sa-kanto.test, password: hain-local

with people as (
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data,
    raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token,
    email_change_token_new, email_change
  )
  select '00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated',
    role || '@' || slug || '.test', extensions.crypt('hain-local', extensions.gen_salt('bf')), now(),
    '{"provider": "email", "providers": ["email"]}', '{}', now(), now(), '', '', '', ''
  from restaurants, unnest(enum_range(null::staff_role)) role
  returning id, email
), identities as (
  insert into auth.identities (id, user_id, provider_id, provider, identity_data, created_at, updated_at)
  select gen_random_uuid(), id, id::text, 'email', jsonb_build_object('sub', id, 'email', email), now(), now()
  from people
)
insert into memberships (user_id, restaurant_id, role)
select p.id, r.id, split_part(p.email, '@', 1)::staff_role
from people p join restaurants r on p.email like '%@' || r.slug || '.test';
