import { ethers } from 'ethers';

/**
 * Creates a SHA-256 hash of the data for blockchain storage
 * This hash is stored on-chain to verify off-chain data integrity
 */
export const createDataHash = async (data: Record<string, unknown>): Promise<string> => {
  const dataString = JSON.stringify(data, Object.keys(data).sort());
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(dataString);
  const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return '0x' + hashHex;
};

/**
 * Verifies that data matches the stored hash
 */
export const verifyDataHash = async (
  data: Record<string, unknown>,
  storedHash: string
): Promise<boolean> => {
  const calculatedHash = await createDataHash(data);
  return calculatedHash === storedHash;
};

/**
 * Formats blockchain transaction for display
 */
export const formatTxHash = (hash: string): string => {
  if (!hash) return '';
  return `${hash.slice(0, 10)}...${hash.slice(-8)}`;
};

/**
 * Gets transaction URL (Ganache doesn't have a block explorer)
 */
export const getEtherscanUrl = (txHash: string): string => {
  // Ganache doesn't have a block explorer, so we return the hash
  // You could implement a local block explorer or just return the hash
  return `#${txHash}`;
};

/**
 * Waits for transaction confirmation and returns receipt
 */
export const waitForTransaction = async (
  provider: ethers.BrowserProvider,
  txHash: string,
  confirmations: number = 1
): Promise<ethers.TransactionReceipt | null> => {
  try {
    const receipt = await provider.waitForTransaction(txHash, confirmations);
    return receipt;
  } catch (error) {
    console.error('Error waiting for transaction:', error);
    return null;
  }
};
