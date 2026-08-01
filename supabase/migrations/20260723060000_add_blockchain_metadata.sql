ALTER TABLE public.batches
  ADD COLUMN IF NOT EXISTS blockchain_tx_hash TEXT,
  ADD COLUMN IF NOT EXISTS blockchain_data_hash TEXT;

ALTER TABLE public.shipments
  ADD COLUMN IF NOT EXISTS blockchain_tx_hash TEXT,
  ADD COLUMN IF NOT EXISTS blockchain_data_hash TEXT;

ALTER TABLE public.administrations
  ADD COLUMN IF NOT EXISTS blockchain_tx_hash TEXT,
  ADD COLUMN IF NOT EXISTS blockchain_data_hash TEXT;
