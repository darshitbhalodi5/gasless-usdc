"use client";

import dynamic from 'next/dynamic';
import { WalletProvider } from "@/src/context/WalletContext";

// Dynamically import components with no SSR
const WalletConnect = dynamic(
  () => import('@/src/components/WalletConnect'),
  { ssr: false }
);

const TransferUSDC = dynamic(
  () => import('@/src/components/TransferUSDC'),
  { ssr: false }
);

const TransactionHistory = dynamic(
  () => import('@/src/components/TransactionHistory'),
  { ssr: false }
);

export default function Home() {
  return (
    <WalletProvider>
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">EIP-7702 Smart Wallet</h1>
            <p className="text-gray-600">
              Send USDC without needing ETH for gas fees
            </p>
          </div>

          <div className="space-y-8">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-bold mb-4">Wallet Connection</h2>
              <WalletConnect />
            </div>

            <TransferUSDC />
            <TransactionHistory />
          </div>
        </div>
      </div>
    </WalletProvider>
  );
}
