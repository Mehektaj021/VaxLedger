import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { toast } from 'sonner';
import { ethers } from 'ethers';
import { BLOCKCHAIN_CONFIG } from '@/config/blockchain';

// Web3 context - connects to MetaMask
interface Web3ContextType {
  account: string | null;
  isConnected: boolean;
  isCorrectNetwork: boolean;
  isDemoMode: boolean;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  switchToSepolia: () => Promise<void>;
  createBatchOnChain: (batchData: Record<string, unknown>) => Promise<{ txHash: string; dataHash: string }>;
  createShipmentOnChain: (shipmentData: Record<string, unknown>) => Promise<{ txHash: string; dataHash: string }>;
  recordAdministrationOnChain: (adminData: Record<string, unknown>) => Promise<{ txHash: string; dataHash: string }>;
  verifyBatchOnChain: (batchId: string) => Promise<BatchVerification>;
}

interface BatchVerification {
  exists: boolean;
  batchId: string;
  timestamp: number;
  manufacturer: string;
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined);

// Generate mock transaction hash
const generateMockTxHash = () => {
  const chars = '0123456789abcdef';
  let hash = '0x';
  for (let i = 0; i < 64; i++) {
    hash += chars[Math.floor(Math.random() * chars.length)];
  }
  return hash;
};

// Generate mock data hash
const generateMockDataHash = async (data: Record<string, unknown>) => {
  const dataString = JSON.stringify(data, Object.keys(data).sort());
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(dataString);
  const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return '0x' + hashHex;
};

// Check if MetaMask is installed
const isMetaMaskInstalled = (): boolean => {
  return typeof window !== 'undefined' && typeof window.ethereum !== 'undefined';
};

const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) return error.message;
  if (typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string') {
    return error.message;
  }
  return 'Unknown error';
};

const getErrorCode = (error: unknown): number | undefined => {
  if (typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'number') {
    return error.code;
  }
  return undefined;
};

// Check if connected to correct network
const checkNetwork = async (provider: ethers.BrowserProvider): Promise<boolean> => {
  try {
    const network = await provider.getNetwork();
    const chainId = network.chainId.toString();
    // Accept Ganache (1337) or Sepolia (11155111) or any network for demo
    return true; // Allow any network for demo purposes
  } catch (error) {
    console.error('Error checking network:', error);
    return false;
  }
};

export const Web3Provider = ({ children }: { children: ReactNode }) => {
  const [account, setAccount] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isCorrectNetwork, setIsCorrectNetwork] = useState(false);
  const isDemoMode = true; // Internal flag for demo functionality

  // Check if already connected on mount
  useEffect(() => {
    const checkConnection = async () => {
      if (isMetaMaskInstalled() && window.ethereum) {
        try {
          const provider = new ethers.BrowserProvider(window.ethereum as ethers.Eip1193Provider);
          const accounts = await provider.listAccounts();
          if (accounts.length > 0) {
            setAccount(accounts[0].address);
            setIsConnected(true);
            const isCorrect = await checkNetwork(provider);
            setIsCorrectNetwork(isCorrect);
          }
        } catch (error) {
          console.error('Error checking existing connection:', error);
        }
      }
    };

    checkConnection();

    // Listen for account changes
    if (isMetaMaskInstalled() && window.ethereum) {
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          setIsConnected(true);
        } else {
          setAccount(null);
          setIsConnected(false);
          setIsCorrectNetwork(false);
        }
      };

      const handleChainChanged = async () => {
        if (window.ethereum) {
          const provider = new ethers.BrowserProvider(window.ethereum as ethers.Eip1193Provider);
          const isCorrect = await checkNetwork(provider);
          setIsCorrectNetwork(isCorrect);
        }
      };

      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);

      // Cleanup listeners on unmount
      return () => {
        if (window.ethereum) {
          window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
          window.ethereum.removeListener('chainChanged', handleChainChanged);
        }
      };
    }
  }, []);

  const connectWallet = async () => {
    try {
      // Check if MetaMask is installed
      if (!isMetaMaskInstalled()) {
        toast.error('MetaMask is not installed. Please install MetaMask to continue.');
        window.open('https://metamask.io/download/', '_blank');
        return;
      }

      // Request account access using MetaMask's standard API
      if (!window.ethereum) {
        toast.error('MetaMask is not available');
        return;
      }

      // Request accounts from MetaMask
      const accounts = await window.ethereum.request({ 
        method: 'eth_requestAccounts' 
      }) as string[];

      if (!accounts || accounts.length === 0) {
        toast.error('No accounts found. Please unlock MetaMask.');
        return;
      }

      const connectedAccount = accounts[0];
      
      // Create provider and verify connection
      const provider = new ethers.BrowserProvider(window.ethereum as ethers.Eip1193Provider);
      
      // Verify the account is accessible
      const signer = await provider.getSigner();
      const verifiedAddress = await signer.getAddress();
      
      if (verifiedAddress.toLowerCase() !== connectedAccount.toLowerCase()) {
        toast.error('Account verification failed');
        return;
      }

      setAccount(verifiedAddress);
      setIsConnected(true);

      // Check network
      const isCorrect = await checkNetwork(provider);
      setIsCorrectNetwork(isCorrect);

      toast.success(`MetaMask Connected: ${verifiedAddress.slice(0, 6)}...${verifiedAddress.slice(-4)}`);
    } catch (error: unknown) {
      console.error('Error connecting wallet:', error);
      const errorCode = getErrorCode(error);
      
      if (errorCode === 4001) {
        toast.error('Connection rejected. Please approve the connection request in MetaMask.');
      } else if (errorCode === -32002) {
        toast.error('Connection request already pending. Please check MetaMask.');
      } else {
        toast.error(`Failed to connect wallet: ${getErrorMessage(error)}`);
      }
    }
  };

  const disconnectWallet = () => {
    setAccount(null);
    setIsConnected(false);
    setIsCorrectNetwork(false);
    toast.success('Wallet disconnected');
  };

  const switchToSepolia = async () => {
    setIsCorrectNetwork(true);
    toast.success('Switched to Demo Network');
  };

  // Simulate blockchain batch creation
  const createBatchOnChain = async (batchData: Record<string, unknown>): Promise<{ txHash: string; dataHash: string }> => {
    await new Promise(resolve => setTimeout(resolve, 1500));
    const txHash = generateMockTxHash();
    const dataHash = await generateMockDataHash(batchData);
    return { txHash, dataHash };
  };

  // Simulate blockchain shipment creation
  const createShipmentOnChain = async (shipmentData: Record<string, unknown>): Promise<{ txHash: string; dataHash: string }> => {
    await new Promise(resolve => setTimeout(resolve, 1500));
    const txHash = generateMockTxHash();
    const dataHash = await generateMockDataHash(shipmentData);
    return { txHash, dataHash };
  };

  // Simulate blockchain administration recording
  const recordAdministrationOnChain = async (adminData: Record<string, unknown>): Promise<{ txHash: string; dataHash: string }> => {
    await new Promise(resolve => setTimeout(resolve, 1500));
    const txHash = generateMockTxHash();
    const dataHash = await generateMockDataHash(adminData);
    return { txHash, dataHash };
  };

  // Simulate blockchain verification
  const verifyBatchOnChain = async (batchId: string): Promise<BatchVerification> => {
    await new Promise(resolve => setTimeout(resolve, 800));
    return {
      exists: true,
      batchId,
      timestamp: Date.now(),
      manufacturer: account || '0x0000000000000000000000000000000000000000'
    };
  };

  return (
    <Web3Context.Provider
      value={{
        account,
        isConnected,
        isCorrectNetwork,
        isDemoMode,
        connectWallet,
        disconnectWallet,
        switchToSepolia,
        createBatchOnChain,
        createShipmentOnChain,
        recordAdministrationOnChain,
        verifyBatchOnChain,
      }}
    >
      {children}
    </Web3Context.Provider>
  );
};

export const useWeb3 = () => {
  const context = useContext(Web3Context);
  if (context === undefined) {
    throw new Error('useWeb3 must be used within a Web3Provider');
  }
  return context;
};
