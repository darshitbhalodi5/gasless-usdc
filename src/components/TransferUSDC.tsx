"use client";

import { useState } from "react";
import { useWallet } from "@/src/context/WalletContext";

export default function TransferUSDC() {
    const { sendUSDC, isLoading, usdcBalance } = useWallet();
    const [toAddress, setToAddress] = useState("");
    const [amount, setAmount] = useState("");
    const [txHash, setTxHash] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isSending, setIsSending] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!toAddress || !amount) {
            setError("Please fill in all fields");
            return;
        }

        try {
            setIsSending(true);
            setError(null);

            // Validate amount
            const amountNum = parseFloat(amount);
            if (isNaN(amountNum) || amountNum <= 0) {
                throw new Error("Please enter a valid amount");
            }

            if (amountNum > parseFloat(usdcBalance)) {
                throw new Error("Insufficient USDC balance");
            }

            // Send transaction
            const hash = await sendUSDC(toAddress as `0x${string}`, amount);
            setTxHash(hash);
            setToAddress("");
            setAmount("");

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (err: any) {
            console.error("Transfer error:", err);
            setError(err.message || "Failed to send USDC");
        } finally {
            setIsSending(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-bold mb-4">Send USDC</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="toAddress" className="block text-sm font-medium text-gray-700 mb-1">
                        Recipient Address
                    </label>
                    <input
                        type="text"
                        id="toAddress"
                        value={toAddress}
                        onChange={(e) => setToAddress(e.target.value)}
                        placeholder="0x..."
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        disabled={isLoading || isSending}
                    />
                </div>

                <div>
                    <div className="flex justify-between items-center mb-1">
                        <label htmlFor="amount" className="block text-sm font-medium text-gray-700">
                            Amount (USDC)
                        </label>
                        <span className="text-sm text-gray-500">
                            Balance: {usdcBalance} USDC
                        </span>
                    </div>
                    <input
                        type="number"
                        id="amount"
                        step="0.01"
                        min="0"
                        max={usdcBalance}
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="0.00"
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        disabled={isLoading || isSending}
                    />
                </div>

                {error && (
                    <div className="text-red-500 text-sm mt-2">
                        {error}
                    </div>
                )}

                {txHash && (
                    <div className="text-green-600 text-sm mt-2">
                        Transaction sent! View on block explorer:
                        <a
                            href={`https://sepolia.etherscan.io/tx/${txHash}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline ml-1"
                        >
                            {txHash.substring(0, 10)}...{txHash.substring(txHash.length - 8)}
                        </a>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={isLoading || isSending || !toAddress || !amount}
                    className={`w-full py-2 px-4 rounded-md text-white font-medium ${isLoading || isSending || !toAddress || !amount
                            ? 'bg-gray-400 cursor-not-allowed'
                            : 'bg-blue-600 hover:bg-blue-700'
                        }`}
                >
                    {isSending ? 'Sending...' : 'Send USDC'}
                </button>
            </form>
        </div>
    );
}
