import type { FhevmInstance } from "../fhevmTypes";

export type FhevmInitSDKOptions = { wasmUrl?: string };
export type FhevmInitSDKType = (options?: FhevmInitSDKOptions) => Promise<boolean>;
export type FhevmLoadSDKType = () => Promise<void>;
export type FhevmWindowType = Window & { relayerSDK: FhevmRelayerSDKType };

export type FhevmRelayerSDKType = {
  __initialized__?: boolean;
  initSDK: FhevmInitSDKType;
  createInstance: (config: any) => Promise<FhevmInstance>;
  SepoliaConfig: any;
};

export type FhevmInstanceConfig = any;

export type FhevmDecryptionSignatureType = {
  publicKey: string;
  privateKey: string;
  signature: string;
  startTimestamp: number;
  durationDays: number;
  userAddress: `0x${string}`;
  contractAddresses: `0x${string}`[];
  eip712: any;
};


