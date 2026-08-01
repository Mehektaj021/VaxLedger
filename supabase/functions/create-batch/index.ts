import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const jsonResponse = (body: Record<string, unknown>, status = 200) => new Response(
  JSON.stringify(body),
  { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status },
);

const isValidDate = (value: unknown): value is string => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};

const requireEnv = (name: string) => {
  const value = Deno.env.get(name);
  if (!value) {
    throw new Error(`Missing ${name} environment variable. Add it in Supabase Edge Functions settings.`);
  }
  return value;
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ success: false, error: 'Method not allowed. Use POST.' }, 405);
  }

  try {
    const supabaseUrl = requireEnv('SUPABASE_URL');
    const supabaseServiceRoleKey = requireEnv('SUPABASE_SERVICE_ROLE_KEY');

    const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

    let body: Record<string, unknown>;
    try {
      const parsedBody: unknown = await req.json();
      if (typeof parsedBody !== 'object' || parsedBody === null || Array.isArray(parsedBody)) {
        return jsonResponse({ success: false, error: 'Request body must be a JSON object.' }, 400);
      }
      body = parsedBody as Record<string, unknown>;
    } catch {
      return jsonResponse({ success: false, error: 'Request body must contain valid JSON.' }, 400);
    }

    const {
      batch_id,
      batch_number,
      vaccine_name,
      manufacturer,
      quantity,
      manufacturing_date,
      expiry_date,
      quality_certificate_url,
      blockchain_tx_hash,
      blockchain_data_hash,
    } = body;

    if (
      typeof batch_id !== 'string' || !batch_id.trim() ||
      typeof batch_number !== 'string' || !batch_number.trim() ||
      typeof vaccine_name !== 'string' || !vaccine_name.trim() ||
      typeof manufacturer !== 'string' || !manufacturer.trim() ||
      !Number.isInteger(quantity) || quantity <= 0
    ) {
      return jsonResponse({ success: false, error: 'Invalid batch data. Batch number, vaccine name, manufacturer, and a positive quantity are required.' }, 422);
    }

    if (
      !isValidDate(manufacturing_date) ||
      !isValidDate(expiry_date) ||
      new Date(`${expiry_date}T00:00:00Z`) <= new Date(`${manufacturing_date}T00:00:00Z`)
    ) {
      return jsonResponse({ success: false, error: 'Manufacturing and expiry dates must be valid YYYY-MM-DD dates, with expiry later than manufacturing.' }, 422);
    }

    console.log('Creating batch:', { batch_id, batch_number, vaccine_name, manufacturer, blockchain_tx_hash });

    // Insert batch into database (simulating blockchain write)
    const { data, error } = await supabase
      .from('batches')
      .insert([{
        batch_id,
        batch_number,
        vaccine_name,
        manufacturer,
        quantity,
        manufacturing_date,
        expiry_date,
        quality_certificate_url,
        blockchain_tx_hash,
        blockchain_data_hash,
        status: 'active'
      }])
      .select()
      .single();

    if (error) {
      console.error('Error creating batch:', error);
      throw error;
    }

    console.log('Batch created successfully:', data);

    return jsonResponse({ success: true, data });

  } catch (error) {
    console.error('Error in create-batch function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return jsonResponse({ success: false, error: errorMessage }, 500);
  }
});
