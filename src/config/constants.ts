export const CHAIN_ID = 11155111; // Sepolia testnet

export const ENTRY_POINT_ADDRESS = "0x4337084D9E255Ff0702461CF8895CE9E3b5Ff108";

export const PIMLICO_API_KEY = process.env.NEXT_PUBLIC_PIMLICO_API_KEY || "";

export const PIMLICO_BUNDLER_URL = `https://api.pimlico.io/v1/sepolia/rpc?apikey=${PIMLICO_API_KEY}`;

export const PIMLICO_PAYMASTER_URL = `https://api.pimlico.io/v2/sepolia/rpc?apikey=${PIMLICO_API_KEY}`;

export const FACTORY_ADDRESS = process.env.NEXT_PUBLIC_FACTORY_ADDRESS || "";

export const USDC_ADDRESS = process.env.NEXT_PUBLIC_USDC_ADDRESS || "";

export const PAYMASTER_ADDRESS = process.env.NEXT_PUBLIC_PAYMASTER_ADDRESS || "";

// Gas configuration
export const GAS_BUFFER = 1.5; // 50% buffer for gas estimation

export const MAX_FEE_PER_GAS = "150000000000"; // 150 gwei

export const MAX_PRIORITY_FEE_PER_GAS = "1000000000"; // 1 gwei
