"use client";

import { useEffect, useState } from "react";
import { useWallet } from "@/src/context/WalletContext";
import { formatDistanceToNow } from "date-fns";

interface Transaction {
  hash: string;
  to: string;
  from: string;
  value: string;
  timestamp: number;
  status: "pending" | "success" | "failed";
}

export default function TransactionHistory() {
  const { smartAccountAddress } = useWallet();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTransactions = async () => {
      if (!smartAccountAddress) {
        setTransactions([]);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);
        
        // In a real implementation, you would fetch transactions from:
        // 1. Your backend API
        // 2. Subgraph
        // 3. Or directly from the blockchain using ethers/viem
        
        // Mock data for demonstration
        const mockTransactions: Transaction[] = [
          {
            hash: "0x123...abc",
            to: "0x456...def",
            from: smartAccountAddress,
            value: "10.5",
            timestamp: Date.now() - 3600000, // 1 hour ago
            status: "success"
          },
          {
            hash: "0x789...xyz",
            to: smartAccountAddress,
            from: "0xabc...123",
            value: "5.25",
            timestamp: Date.now() - 86400000, // 1 day ago
            status: "success"
          }
        ];
        
        setTransactions(mockTransactions);
      } catch (err) {
        console.error("Error fetching transactions:", err);
        setError("Failed to load transaction history");
      } finally {
        setIsLoading(false);
      }
    };

    fetchTransactions();
  }, [smartAccountAddress]);

  const shortenHash = (hash: string) => {
    return `${hash.substring(0, 6)}...${hash.substring(hash.length - 4)}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "success":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "failed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (!smartAccountAddress) {
    return null;
  }

  return (
    <div className="mt-8">
      <h2 className="text-xl font-bold mb-4">Transaction History</h2>
      
      {isLoading ? (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      ) : error ? (
        <div className="bg-red-50 border-l-4 border-red-400 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      ) : transactions.length === 0 ? (
        <div className="bg-gray-50 p-6 rounded-lg text-center">
          <p className="text-gray-500">No transactions found</p>
        </div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {transactions.map((tx) => (
              <li key={tx.hash}>
                <a 
                  href={`https://sepolia.etherscan.io/tx/${tx.hash}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="block hover:bg-gray-50"
                >
                  <div className="px-4 py-4 sm:px-6">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-blue-600 truncate">
                        {shortenHash(tx.hash)}
                      </p>
                      <div className="ml-2 flex-shrink-0 flex">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(tx.status)}`}>
                          {tx.status.charAt(0).toUpperCase() + tx.status.slice(1)}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 sm:flex sm:justify-between">
                      <div className="sm:flex">
                        <p className="flex items-center text-sm text-gray-500">
                          <span className="mr-1">{tx.from === smartAccountAddress ? 'To:' : 'From:'}</span>
                          <span className="font-mono">
                            {tx.from === smartAccountAddress 
                              ? shortenHash(tx.to) 
                              : shortenHash(tx.from)}
                          </span>
                        </p>
                      </div>
                      <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                        <p>
                          {tx.from === smartAccountAddress ? '-' : '+'}{tx.value} USDC • {formatDistanceToNow(new Date(tx.timestamp), { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
