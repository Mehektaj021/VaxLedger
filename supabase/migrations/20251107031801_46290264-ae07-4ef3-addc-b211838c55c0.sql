-- Create batches table for manufacturer data
CREATE TABLE public.batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id TEXT UNIQUE NOT NULL,
  batch_number TEXT NOT NULL,
  vaccine_name TEXT NOT NULL,
  manufacturer TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  manufacturing_date DATE NOT NULL,
  expiry_date DATE NOT NULL,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create shipments table for distributor data
CREATE TABLE public.shipments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id TEXT UNIQUE NOT NULL,
  batch_id TEXT NOT NULL REFERENCES public.batches(batch_id),
  origin TEXT NOT NULL,
  destination TEXT NOT NULL,
  temperature TEXT NOT NULL,
  status TEXT DEFAULT 'in-transit',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create administrations table for hospital data
CREATE TABLE public.administrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id TEXT NOT NULL REFERENCES public.batches(batch_id),
  patient_id TEXT NOT NULL,
  dose_number INTEGER NOT NULL,
  hospital_id TEXT NOT NULL,
  administered_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.administrations ENABLE ROW LEVEL SECURITY;

-- Create public read policies (for patient verification)
CREATE POLICY "Allow public read access to batches"
  ON public.batches FOR SELECT
  USING (true);

CREATE POLICY "Allow public read access to shipments"
  ON public.shipments FOR SELECT
  USING (true);

CREATE POLICY "Allow public read access to administrations"
  ON public.administrations FOR SELECT
  USING (true);

-- Create public write policies (simulating blockchain immutability)
CREATE POLICY "Allow public insert to batches"
  ON public.batches FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public insert to shipments"
  ON public.shipments FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public insert to administrations"
  ON public.administrations FOR INSERT
  WITH CHECK (true);

-- Create indexes for better query performance
CREATE INDEX idx_batches_batch_id ON public.batches(batch_id);
CREATE INDEX idx_shipments_batch_id ON public.shipments(batch_id);
CREATE INDEX idx_administrations_batch_id ON public.administrations(batch_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_batches_updated_at
  BEFORE UPDATE ON public.batches
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_shipments_updated_at
  BEFORE UPDATE ON public.shipments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Enable realtime for all tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.batches;
ALTER PUBLICATION supabase_realtime ADD TABLE public.shipments;
ALTER PUBLICATION supabase_realtime ADD TABLE public.administrations;