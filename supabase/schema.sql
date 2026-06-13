create table if not exists internship_applications (
  id uuid primary key default gen_random_uuid(),
  company text not null,
  role text not null,
  type text not null check (type in ('internship', 'research', 'new_grad', 'co_op')),
  status text not null check (status in ('to_apply', 'applied', 'phone_screen', 'interview', 'final_round', 'offer', 'rejected', 'withdrawn')),
  applied_date date not null,
  notes text,
  url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
