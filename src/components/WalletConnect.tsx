"use client";

import { useWallet } from "@/src/context/WalletContext";

export default function WalletConnect() {
  const {
    address,
    smartAccountAddress,
    usdcBalance,
    isConnected,
    isLoading,
    connect,
    disconnect,
  } = useWallet();

  const shortenAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  if (!isConnected) {
    return (
      <button
        onClick={connect}
        disabled={isLoading}
        className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg disabled:opacity-50"
      >
        {isLoading ? "Connecting..." : "Connect Wallet"}
      </button>
    );
  }

  return (
    <div className="bg-white p-4 rounded-lg shadow-md">
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Wallet:</span>
          <span className="font-mono">{shortenAddress(address || "")}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Smart Account:</span>
          <span className="font-mono">
            {smartAccountAddress ? shortenAddress(smartAccountAddress) : "N/A"}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-600">USDC Balance:</span>
          <span className="font-mono">{usdcBalance} USDC</span>
        </div>
        <button
          onClick={disconnect}
          className="w-full mt-4 bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg"
        >
          Disconnect
        </button>
      </div>
    </div>
  );
}
