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

    const { batch_id } = await req.json();

    if (!batch_id) {
      return new Response(
        JSON.stringify({ success: false, found: false, error: 'Batch ID is required.' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 422 },
      );
    }

    console.log('Getting vaccine data for batch:', batch_id);

    // Get batch data
    const { data: batch, error: batchError } = await supabase
      .from('batches')
      .select('*')
      .eq('batch_id', batch_id)
      .single();

    if (batchError || !batch) {
      console.error('Batch not found:', batchError);
      return new Response(
        JSON.stringify({ success: false, found: false, message: 'Batch not found' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 404 }
      );
    }

    // Get shipment data
    const { data: shipments, error: shipmentsError } = await supabase
      .from('shipments')
      .select('*')
      .eq('batch_id', batch_id);

    if (shipmentsError) {
      console.error('Error fetching shipments:', shipmentsError);
    }

    // Get administration records
    const { data: administrations, error: adminError } = await supabase
      .from('administrations')
      .select('*')
      .eq('batch_id', batch_id);

    if (adminError) {
      console.error('Error fetching administrations:', adminError);
    }

    const vaccineData = {
      batch,
      shipments: shipments || [],
      administrations: administrations || []
    };

    console.log('Vaccine data retrieved successfully:', vaccineData);

    return new Response(
      JSON.stringify({ success: true, found: true, data: vaccineData }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in get-vaccine-data function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
