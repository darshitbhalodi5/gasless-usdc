import { createPublicClient, http, createWalletClient, custom } from "viem";
import { sepolia } from "viem/chains";
import { createPimlicoClient } from "permissionless/clients/pimlico";
import { ENTRY_POINT_ADDRESS, PIMLICO_BUNDLER_URL, PIMLICO_PAYMASTER_URL } from "../config/constants";

// Create a public client for read operations
export const publicClient = createPublicClient({
  chain: sepolia,
  transport: http(),
});

// Get a wallet client for write operations
export const getWalletClient = () => {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("No ethereum provider found");
  }
  
  return createWalletClient({
    chain: sepolia,
    transport: custom(window.ethereum),
  });
};

// Create a paymaster client for sponsored transactions
export const paymasterClient = createPimlicoClient({
  transport: http(PIMLICO_PAYMASTER_URL),
  entryPoint: { address: ENTRY_POINT_ADDRESS as `0x${string}`, version: "0.7" },
});

// Get a bundler client for sending user operations
export const getPimlicoBundlerClient = () => {
  return createPimlicoClient({
    transport: http(PIMLICO_BUNDLER_URL),
    entryPoint: { address: ENTRY_POINT_ADDRESS as `0x${string}`, version: "0.7" },
  });
};

export const getSmartAccountAddress = async (owner: string) => {
  const response = await fetch(PIMLICO_BUNDLER_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      method: "eth_getSmartAccountAddress",
      params: [owner],
      id: 1,
    }),
  });

  const data = await response.json();
  return data.result;
};
