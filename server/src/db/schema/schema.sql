CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TYPE user_role AS ENUM ('admin', 'provider', 'customer');
CREATE TYPE booking_status AS ENUM ('pending', 'confirmed', 'cancelled', 'completed', 'no_show');
CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'failed', 'refunded');

CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  phone         TEXT,
  role          user_role NOT NULL DEFAULT 'customer',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);


CREATE TABLE provider_profiles (
  user_id    INT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  slug       TEXT NOT NULL UNIQUE,
  bio        TEXT,
  timezone   TEXT NOT NULL DEFAULT 'UTC',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE services (
  id           SERIAL PRIMARY KEY,
  provider_id  INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title        TEXT NOT NULL,
  description  TEXT,
  duration_min INT NOT NULL CHECK (duration_min > 0),
  buffer_min   INT NOT NULL DEFAULT 0 CHECK (buffer_min >= 0),
  price_cents  INT NOT NULL CHECK (price_cents >= 0),
  currency     CHAR(3) NOT NULL DEFAULT 'EUR',
  is_active    BOOLEAN NOT NULL DEFAULT true,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_services_provider ON services(provider_id);

CREATE TABLE working_hours (
  id          SERIAL PRIMARY KEY,
  provider_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  weekday     SMALLINT NOT NULL CHECK (weekday BETWEEN 0 AND 6),
  start_time  TIME NOT NULL,
  end_time    TIME NOT NULL,
  CHECK (start_time < end_time)
);
CREATE INDEX idx_working_hours_provider ON working_hours(provider_id, weekday);

CREATE TABLE time_off (
  id          SERIAL PRIMARY KEY,
  provider_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  during      TSTZRANGE NOT NULL,
  reason      TEXT
);
CREATE INDEX idx_time_off_provider ON time_off USING gist (provider_id, during);

CREATE TABLE bookings (
  id           SERIAL PRIMARY KEY,
  service_id   INT NOT NULL REFERENCES services(id),
  provider_id  INT NOT NULL REFERENCES users(id),
  customer_id  INT NOT NULL REFERENCES users(id),
  during       TSTZRANGE NOT NULL,
  status       booking_status NOT NULL DEFAULT 'pending',
  price_cents  INT NOT NULL,
  currency     CHAR(3) NOT NULL,
  notes        TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  cancelled_at TIMESTAMPTZ,
  CONSTRAINT no_overlap EXCLUDE USING gist (
    provider_id WITH =,
    during WITH &&
  ) WHERE (status IN ('pending', 'confirmed'))
);
CREATE INDEX idx_bookings_customer ON bookings(customer_id);

CREATE TABLE payments (
  id           SERIAL PRIMARY KEY,
  booking_id   INT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  amount_cents INT NOT NULL,
  currency     CHAR(3) NOT NULL,
  status       payment_status NOT NULL DEFAULT 'pending',
  external_id  TEXT UNIQUE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE notifications (
  id         SERIAL PRIMARY KEY,
  booking_id INT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  channel    TEXT NOT NULL CHECK (channel IN ('email', 'sms')),
  kind       TEXT NOT NULL CHECK (kind IN ('confirmation', 'reminder', 'cancellation')),
  send_at    TIMESTAMPTZ NOT NULL,
  sent_at    TIMESTAMPTZ
);

CREATE TABLE reviews (
  id         SERIAL PRIMARY KEY,
  booking_id INT NOT NULL UNIQUE REFERENCES bookings(id) ON DELETE CASCADE,
  rating     SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment    TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE refresh_tokens (
  id         SERIAL PRIMARY KEY,
  user_id    INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ip_address TEXT NOT NULL,
  device_info TEXT,
  last_used_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

create table verify_token(
  id          serial    primary key,
  user_id     int not   null,
  token       text not  null unique,
  expire_at   timestamp not null,
  created_at  timestamp default current_timestamp,
  is_verified boolean default false
);