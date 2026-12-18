CREATE TABLE public.cv_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  raw_input jsonb NOT NULL,
  cv_content jsonb NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'refunded')),
  amount numeric(12,2) NOT NULL,
  currency text NOT NULL DEFAULT 'ARS',
  mp_payment_id text,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.cv_orders TO service_role;

ALTER TABLE public.cv_orders ENABLE ROW LEVEL SECURITY;