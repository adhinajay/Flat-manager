-- Moves data that other owners saved under their own account into the main owner's shared data.
update units    set owner_id = p.owner_id from profiles p where units.owner_id    = p.id and p.role = 'owner' and p.owner_id is not null;
update tenants  set owner_id = p.owner_id from profiles p where tenants.owner_id  = p.id and p.role = 'owner' and p.owner_id is not null;
update payments set owner_id = p.owner_id from profiles p where payments.owner_id = p.id and p.role = 'owner' and p.owner_id is not null;
