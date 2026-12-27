SELECT code, arrived FROM parcels WHERE collected IS NULL ORDER BY arrived DESC;
