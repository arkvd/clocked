create table shifts(
  id bigint generated always as identity primary key,
  shift_date timestamptz NOT NULL,
  shift_type varchar(10) check (shift_type in ('fullDay', 'halfDay', 'customDay')) NOT NULL,
  shift_hours numeric(2,1) check (shift_hours between 0 and 8) NOT NULL
);
