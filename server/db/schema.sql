create table users(
  id bigint generated always as identity primary key,
  role varchar(10) check (role in ('user', 'admin')) default 'user' not null,
  username varchar(50) unique not null,
  password_hash varchar(255) not null,
  is_approved boolean default false not null
);

create table shifts(
  id bigint generated always as identity primary key,
  shift_date timestamptz not null,
  shift_type varchar(10) check (shift_type in ('fullDay', 'halfDay', 'customDay')) not null,
  shift_hours numeric(2,1) check (shift_hours between 0 and 8) not null,
  user_id bigint references users(id) not null
);
