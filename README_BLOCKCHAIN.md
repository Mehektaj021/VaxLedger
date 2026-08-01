# VaxLedger Blockchain Integration

This application integrates Ethereum blockchain for immutable vaccine tracking with a hybrid approach combining on-chain and off-chain data storage.

## Architecture

### Hybrid Data Storage
- **On-Chain**: Critical tracking data and verification hashes stored on Ethereum (Ganache local development)
- **Off-Chain**: Detailed data stored in Supabase database with hash references for validation
- **Validation**: Data integrity verified by comparing database records with blockchain hashes

### Smart Contract
Located in `contracts/VaccineTracking.sol`, the smart contract manages:
- Batch creation by manufacturers
- Shipment tracking by distributors  
- Administration records by hospitals
- Public batch verification

## Setup Instructions

### 1. Install MetaMask
- Install MetaMask browser extension from [metamask.io](https://metamask.io)
- Create a wallet and save your seed phrase securely

### 2. Install and Start Ganache
- Download Ganache from [trufflesuite.com/ganache](https://trufflesuite.com/ganache/)
- Install and start Ganache
- Note the RPC server URL (default: HTTP://127.0.0.1:7545)
- Ganache provides 10 pre-funded accounts with 100 ETH each

### 3. Connect MetaMask to Ganache
1. Open MetaMask
2. Click network dropdown → "Add Network"
3. Add custom network:
   - Network Name: Ganache Local
   - RPC URL: http://127.0.0.1:7545
   - Chain ID: 1337
   - Currency Symbol: ETH
4. Import a Ganache account to MetaMask:
   - Copy private key from Ganache (click key icon)
   - MetaMask → Import Account → Paste private key

### 4. Deploy Smart Contract
```bash
# Using Remix IDE (recommended for quick deployment)
1. Open https://remix.ethereum.org
2. Create new file: VaccineTracking.sol
3. Copy contract code from contracts/VaccineTracking.sol
4. Compile with Solidity 0.8.19+
5. Go to Deploy & Run Transactions tab
6. Select "Injected Provider - MetaMask" as environment
7. Ensure MetaMask is connected to Ganache
8. Click Deploy and confirm in MetaMask
9. Copy deployed contract address
```

### 5. Configure Application
Update the contract address in `src/config/blockchain.ts`:
```typescript
export const BLOCKCHAIN_CONFIG = {
  CONTRACT_ADDRESS: '0xYourDeployedContractAddress',
  // ... rest of config
}
```

## User Roles & Wallet Requirements

### Manufacturer Dashboard
- **Requires**: MetaMask wallet connected to Ganache
- **Actions**: Create vaccine batches on blockchain
- **Gas Costs**: Instant and free on local Ganache

### Distributor Dashboard
- **Requires**: MetaMask wallet connected to Ganache
- **Actions**: Create shipment records on blockchain
- **Gas Costs**: Instant and free on local Ganache

### Hospital Dashboard
- **Requires**: MetaMask wallet connected to Ganache (for recording administrations)
- **Actions**: 
  - Verify batches (free, read-only)
  - Record administrations on blockchain
- **Gas Costs**: Instant and free on local Ganache

### Patient Dashboard
- **No Wallet Required**: Patients can verify vaccines using batch IDs without needing a wallet

## How It Works

### Creating a Batch (Manufacturer)
1. Connect MetaMask wallet to Ganache
2. Fill in batch details
3. Upload quality certificate (optional)
4. Submit - triggers blockchain transaction
5. Confirm transaction in MetaMask (instant on Ganache)
6. Data hash stored on-chain, full details stored off-chain
7. Transaction hash saved for verification

### Creating a Shipment (Distributor)
1. Connect MetaMask wallet
2. Enter batch ID and shipment details
3. Submit - creates blockchain record
4. Shipment linked to batch on-chain
5. Full logistics data stored off-chain with hash reference

### Recording Administration (Hospital)
1. Connect MetaMask wallet
2. Verify batch authenticity first (optional but recommended)
3. Enter patient details
4. Submit - records on blockchain
5. Creates immutable administration record

### Verifying a Batch (Anyone)
1. Enter batch ID
2. System queries smart contract
3. Fetches on-chain and off-chain data
4. Validates data integrity using hashes
5. Displays complete verification results

## Data Integrity

### Hash Verification
Each blockchain transaction includes a SHA-256 hash of the off-chain data:
- Ensures database records haven't been tampered with
- Allows verification of data authenticity
- Provides cryptographic proof of data integrity

### Example Verification Flow
```javascript
// On-chain: dataHash = 0xabc123...
// Off-chain: Full batch details in database
// Verification: Hash(database_data) === dataHash
```

## Security Features

1. **Immutable Records**: Once written to blockchain, records cannot be altered
2. **Transparent Verification**: Anyone can verify batch authenticity
3. **Role-Based Actions**: Only authorized roles can create records
4. **Data Integrity**: Hashes ensure off-chain data hasn't been modified
5. **Audit Trail**: Complete transaction history on blockchain explorer

## Troubleshooting

### MetaMask Not Detected
- Ensure MetaMask extension is installed and unlocked
- Refresh the page after installing MetaMask

### Wrong Network
- Click "Switch to Ganache" button in the dashboard
- Or manually switch in MetaMask to Ganache network (localhost:7545)

### Ganache Not Running
- Start Ganache application
- Verify RPC server is running on http://127.0.0.1:7545
- Check that the network is accessible

### Transaction Failed
- Ensure Ganache is running
- Check that MetaMask is connected to Ganache network
- Verify contract address is correctly configured
- Check browser console for detailed error messages
- Restart Ganache if needed (transactions are instant)

## Production Deployment

### Moving to Testnet/Mainnet
**For Testing**: Deploy to Sepolia testnet
1. Get test ETH from Sepolia faucets
2. Deploy contract to Sepolia
3. Update `src/config/blockchain.ts`:
   ```typescript
   SEPOLIA_CHAIN_ID: '0xaa36a7',
   SEPOLIA_RPC_URL: 'https://sepolia.infura.io/v3/YOUR_PROJECT_ID'
   ```
4. Update Web3Context.tsx to use Sepolia

**For Production**: Deploy to Ethereum mainnet
1. Update network configuration to Ethereum mainnet
2. Deploy contract to mainnet (requires real ETH)
3. Update contract address in config
4. Change chain ID to `0x1` in blockchain config
5. Ensure users have sufficient ETH for gas fees

### Cost Considerations
- Mainnet transactions cost real money (gas fees)
- Consider implementing gasless transactions or meta-transactions
- Batch multiple operations when possible
- Monitor gas prices and optimize transaction timing
- Consider L2 solutions (Polygon, Arbitrum) for lower costs








