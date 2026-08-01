$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

Write-Host 'Logging in to Supabase CLI...'
supabase login

Write-Host 'Linking project...'
supabase link --project-ref hzpdzpxnrdaxifvronkr
if ($LASTEXITCODE -ne 0) {
	throw 'Supabase project linking failed.'
}

Write-Host 'Deploying Edge Functions...'
$functions = @('create-batch', 'create-shipment', 'get-vaccine-data', 'record-administration', 'verify-batch')
foreach ($function in $functions) {
	supabase functions deploy $function
	if ($LASTEXITCODE -ne 0) {
		throw "Deployment failed for function: $function"
	}
}

Write-Host 'Deployment complete. Make sure these secrets exist in Supabase Dashboard > Settings > Edge Functions:'
Write-Host 'SUPABASE_URL=https://hzpdzpxnrdaxifvronkr.supabase.co'
Write-Host 'SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>'
