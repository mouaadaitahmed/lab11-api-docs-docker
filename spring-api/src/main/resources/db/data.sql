USE spring_db;

INSERT INTO categories (name) VALUES ('Électronique'), ('Livres');

INSERT INTO products (name, price, category_id) VALUES
  ('Smartphone', 699.99, 1),
  ('Laptop', 1199.00, 1),
  ('Roman', 19.90, 2);
