-- Add blockchain transaction hash columns to track on-chain records
ALTER TABLE public.batches 
ADD COLUMN IF NOT EXISTS blockchain_tx_hash text,
ADD COLUMN IF NOT EXISTS blockchain_data_hash text;

ALTER TABLE public.shipments 
ADD COLUMN IF NOT EXISTS blockchain_tx_hash text,
ADD COLUMN IF NOT EXISTS blockchain_data_hash text;

ALTER TABLE public.administrations 
ADD COLUMN IF NOT EXISTS blockchain_tx_hash text,
ADD COLUMN IF NOT EXISTS blockchain_data_hash text;

-- Create index for faster lookup by transaction hash
CREATE INDEX IF NOT EXISTS idx_batches_tx_hash ON public.batches(blockchain_tx_hash);
CREATE INDEX IF NOT EXISTS idx_shipments_tx_hash ON public.shipments(blockchain_tx_hash);
CREATE INDEX IF NOT EXISTS idx_administrations_tx_hash ON public.administrations(blockchain_tx_hash);
