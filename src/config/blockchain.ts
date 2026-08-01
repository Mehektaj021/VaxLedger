/**
 * Blockchain Configuration
 * 
 * To use this app with blockchain features:
 * 1. Install and start Ganache (download from https://trufflesuite.com/ganache/)
 * 2. Deploy the VaccineTracking.sol contract to your Ganache instance
 * 3. Update CONTRACT_ADDRESS below with your deployed contract address
 * 4. Connect MetaMask to Ganache network (http://127.0.0.1:7545)
 * 
 * Ganache provides instant transactions and pre-funded accounts for testing
 */

export const BLOCKCHAIN_CONFIG = {
  // TODO: Add your deployed contract address here after deploying VaccineTracking.sol
  CONTRACT_ADDRESS: '', // Example: '0x1234567890123456789012345678901234567890'
  GANACHE_CHAIN_ID: '0x539', // 1337 in hex (default Ganache chain ID)
  GANACHE_RPC_URL: 'http://127.0.0.1:7545',
  NETWORK_NAME: 'Ganache Local',
} as const;
