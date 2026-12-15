-- BANDORA schema. Applied with: npm run db:migrate (uses DATABASE_URL_UNPOOLED).
-- The database is reached only from server code, never exposed to the browser.

create table if not exists genres (
  slug text primary key,
  name text not null,
  blurb text not null default '',
  hue int not null default 0
);

create table if not exists bands (
  slug text primary key,
  name text not null,
  country text not null default '',
  city text not null default '',
  formed int not null default 0,
  genres text[] not null default '{}',
  tagline text not null default '',
  bio text not null default '',
  history text[] not null default '{}',
  hue int not null default 0,
  members jsonb not null default '[]',
  related text[] not null default '{}',
  added_at date not null default current_date,
  spotify_artist_id text,
  musicbrainz_id text,
  image_url text
);

create table if not exists albums (
  slug text primary key,
  band_slug text not null references bands(slug) on delete cascade on update cascade,
  title text not null,
  year int not null,
  release_date date not null,
  type text not null check (type in ('Album','EP','Single','Live')),
  genre text not null default '',
  hue int not null default 0,
  label text not null default '',
  tracks jsonb not null default '[]',
  added_at date not null default current_date,
  spotify_album_id text,
  image_url text
);
create index if not exists albums_band_idx on albums(band_slug);
