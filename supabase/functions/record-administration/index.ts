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

    const { batch_id, patient_id, dose_number, hospital_id, blockchain_tx_hash, blockchain_data_hash } = await req.json();

    if (!batch_id || !patient_id || !hospital_id || !Number.isInteger(dose_number) || dose_number <= 0) {
      return new Response(
        JSON.stringify({ success: false, error: 'Invalid administration data. Batch, patient, hospital, and a positive dose number are required.' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 422 },
      );
    }

    console.log('Recording administration:', { batch_id, patient_id, dose_number, hospital_id, blockchain_tx_hash });

    // Insert administration record
    const { data, error } = await supabase
      .from('administrations')
      .insert([{
        batch_id,
        patient_id,
        dose_number,
        hospital_id,
        blockchain_tx_hash,
        blockchain_data_hash
      }])
      .select()
      .single();

    if (error) {
      console.error('Error recording administration:', error);
      throw error;
    }

    console.log('Administration recorded successfully:', data);

    return new Response(
      JSON.stringify({ success: true, data }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in record-administration function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
