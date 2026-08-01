import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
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

  try {
    const supabaseUrl = requireEnv('SUPABASE_URL');
    const supabaseServiceRoleKey = requireEnv('SUPABASE_SERVICE_ROLE_KEY');

    const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

    const { shipment_id, batch_id, origin, destination, temperature, status, blockchain_tx_hash, blockchain_data_hash } = await req.json();

    if (!shipment_id || !batch_id || !origin || !destination || !temperature || !status) {
      return new Response(
        JSON.stringify({ success: false, error: 'Invalid shipment data. Shipment, batch, origin, destination, temperature, and status are required.' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 422 },
      );
    }

    console.log('Creating shipment:', { shipment_id, batch_id, origin, destination, blockchain_tx_hash });

    // Insert shipment into database
    const { data, error } = await supabase
      .from('shipments')
      .insert([{
        shipment_id,
        batch_id,
        origin,
        destination,
        temperature,
        status,
        blockchain_tx_hash,
        blockchain_data_hash
      }])
      .select()
      .single();

    if (error) {
      console.error('Error creating shipment:', error);
      throw error;
    }

    console.log('Shipment created successfully:', data);

    return new Response(
      JSON.stringify({ success: true, data }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in create-shipment function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
