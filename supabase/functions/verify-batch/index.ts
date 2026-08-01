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

    console.log('Verifying batch:', batch_id);

    // Query batch from database
    const { data: batch, error } = await supabase
      .from('batches')
      .select('*')
      .eq('batch_id', batch_id)
      .single();

    if (error) {
      console.error('Error verifying batch:', error);
      return new Response(
        JSON.stringify({ success: false, found: false, message: 'Batch not found' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 404 }
      );
    }

    console.log('Batch verified successfully:', batch);

    return new Response(
      JSON.stringify({ success: true, found: true, data: batch }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in verify-batch function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
