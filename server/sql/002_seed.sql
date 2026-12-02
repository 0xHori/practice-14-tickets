INSERT INTO categories (name) VALUES
  ('Оборудование'),
  ('Программное обеспечение'),
  ('Сеть');

INSERT INTO tickets (title, category_id, status) VALUES
  ('Не включается монитор', 1, 'open'),
  ('Принтер не печатает', 1, 'closed'),
  ('Не запускается редактор', 2, 'open'),
  ('Не работает Wi-Fi в аудитории', 3, 'open'),
  ('Не работает доступ к локальной сети', 3, 'closed');
