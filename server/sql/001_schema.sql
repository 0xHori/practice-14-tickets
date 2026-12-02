CREATE TABLE categories (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name varchar(40) NOT NULL UNIQUE
);

CREATE TABLE tickets (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title varchar(100) NOT NULL,
  category_id integer NOT NULL REFERENCES categories (id),
  status varchar(10) NOT NULL DEFAULT 'open',
  CONSTRAINT title_length CHECK (length(btrim(title)) BETWEEN 3 AND 100),
  CONSTRAINT ticket_status CHECK (status IN ('open', 'closed'))
);
