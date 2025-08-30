"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Address, parseEther, createPublicClient, http, encodeFunctionData } from "viem";
import { USDC_ADDRESS } from "../config/constants";
import { getWalletClient } from "../lib/pimlico";
import { sepolia } from "viem/chains";

// Create a public client for read operations
export const publicClient = createPublicClient({
  chain: sepolia,
  transport: http(),
});

interface WalletContextType {
  address: Address | undefined;
  smartAccountAddress: Address | undefined;
  usdcBalance: string;
  isConnected: boolean;
  isLoading: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
  sendUSDC: (to: Address, amount: string) => Promise<string>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

const usdcAbi = [
  {
    constant: true,
    inputs: [{ name: "_owner", type: "address" }],
    name: "balanceOf",
    outputs: [{ name: "balance", type: "uint256" }],
    payable: false,
    stateMutability: "view",
    type: "function",
  },
  {
    constant: false,
    inputs: [
      { name: "_to", type: "address" },
      { name: "_value", type: "uint256" },
    ],
    name: "transfer",
    outputs: [{ name: "success", type: "bool" }],
    payable: false,
    stateMutability: "nonpayable",
    type: "function",
  },
] as const;

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [address, setAddress] = useState<Address>();
  const [smartAccountAddress, setSmartAccountAddress] = useState<Address>();
  const [usdcBalance, setUsdcBalance] = useState("0");
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const updateUSDCBalance = async (address: Address) => {
    try {
      const balance = await publicClient.readContract({
        address: USDC_ADDRESS as Address,
        abi: usdcAbi,
        functionName: "balanceOf",
        args: [address],
      });
      setUsdcBalance((Number(balance) / 1e6).toString());
    } catch (error) {
      console.error("Error fetching USDC balance:", error);
    }
  };

  const connect = async () => {
    try {
      setIsLoading(true);
      if (!window.ethereum) {
        throw new Error("No ethereum provider found");
      }
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      }) as string[];
      const [address] = accounts;
      
      setAddress(address as Address);
      setIsConnected(true);
      
      // Get or create smart account
      const smartAccount = await getSmartAccountAddress(address);
      setSmartAccountAddress(smartAccount);
      
      // Update balances
      await updateUSDCBalance(smartAccount);
      
    } catch (error) {
      console.error("Error connecting wallet:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const disconnect = useCallback(() => {
    setAddress(undefined);
    setSmartAccountAddress(undefined);
    setUsdcBalance("0");
    setIsConnected(false);
  }, []);

  const sendUSDC = async (to: Address, amount: string): Promise<string> => {
    if (!address || !smartAccountAddress) {
      throw new Error("Wallet not connected");
    }

    try {
      setIsLoading(true);
      const walletClient = getWalletClient();
      
      // Prepare the USDC transfer data
      const amountInWei = parseEther(amount);
      
      // Create and send the transaction directly for now
      // In a production app, you would use account abstraction with user operations
      const [account] = await walletClient.getAddresses();
      if (!account) {
        throw new Error('No account found');
      }
      
      const hash = await walletClient.sendTransaction({
        account,
        to: USDC_ADDRESS as Address,
        data: encodeFunctionData({
          abi: usdcAbi,
          functionName: "transfer",
          args: [to, amountInWei],
        }),
      });
      
      // Wait for transaction receipt
      const receipt = await publicClient.waitForTransactionReceipt({
        hash,
      });
      
      if (receipt.status === 'reverted') {
        throw new Error('Transaction reverted');
      }
      
      return hash;
      
    } catch (error) {
      console.error("Error sending USDC:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const checkConnection = async () => {
      if (window.ethereum) {
        try {
          const accounts = await window.ethereum.request({ method: "eth_accounts" }) as string[];
          if (accounts && accounts.length > 0) {
            const account = accounts[0] as Address;
            setAddress(account);
            setIsConnected(true);
            // Get smart account address
            const smartAccount = await getSmartAccountAddress(account);
            setSmartAccountAddress(smartAccount);
            await updateUSDCBalance(smartAccount);
          }
        } catch (error) {
          console.error("Error checking connection:", error);
        }
      }
    };

    checkConnection();

    // Listen for account changes
    const handleAccountsChanged = (accounts: unknown) => {
      const accountsList = accounts as string[];
      if (!accountsList || accountsList.length === 0) {
        disconnect();
      } else {
        const account = accountsList[0] as Address;
        setAddress(account);
        // Update smart account address
        getSmartAccountAddress(account).then(setSmartAccountAddress);
      }
    };

    if (window.ethereum) {
      window.ethereum.on("accountsChanged", handleAccountsChanged);
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      }
    };
  }, [disconnect]);

  return (
    <WalletContext.Provider
      value={{
        address,
        smartAccountAddress,
        usdcBalance,
        isConnected,
        isLoading,
        connect,
        disconnect,
        sendUSDC,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error("useWallet must be used within a WalletProvider");
  }
  return context;
};

// Helper function to get smart account address
async function getSmartAccountAddress(owner: string): Promise<Address> {
  // In a real implementation, this would call your factory contract
  // For now, we'll return a deterministic address based on the owner
  // This is just for demonstration purposes
  const prefix = "0x";
  const suffix = owner.slice(2).padStart(40, "0");
  return (prefix + suffix) as Address;
}
