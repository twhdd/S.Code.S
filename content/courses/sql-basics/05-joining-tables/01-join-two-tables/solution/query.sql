SELECT dishes.name, chefs.name
FROM dishes
JOIN chefs ON dishes.chef_id = chefs.id;
