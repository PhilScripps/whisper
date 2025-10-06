import { ethers } from "ethers";

export type FhevmInstance = {
  createEncryptedInput: (contractAddress: string, userAddress: string) => {
    add32: (v: number | bigint) => void;
    add8: (v: number | bigint) => void;
    encrypt: () => Promise<{ handles: string[]; inputProof: string }>;
  };
  userDecrypt: (
    items: { handle: string; contractAddress: string }[],
    privateKey: string,
    publicKey: string,
    signature: string,
    contractAddresses: string[],
    userAddress: string,
    startTimestamp: number,
    durationDays: number
  ) => Promise<Record<string, bigint | string | boolean>>;
  generateKeypair: () => { publicKey: string; privateKey: string };
  createEIP712: (
    publicKey: string,
    contractAddresses: string[],
    startTimestamp: number,
    durationDays: number
  ) => any;
  getPublicKey: () => any;
  getPublicParams: (s: number) => any;
};

export type EIP712Type = any;

export type FhevmLoadSDKType = () => Promise<void>;
export type FhevmInitSDKOptions = { wasmUrl?: string };
export type FhevmInitSDKType = (options?: FhevmInitSDKOptions) => Promise<boolean>;

export type FhevmRelayerSDKType = {
  __initialized__?: boolean;
  initSDK: FhevmInitSDKType;
  createInstance: (config: any) => Promise<FhevmInstance>;
  SepoliaConfig: any;
};

export type FhevmWindowType = Window & { relayerSDK: FhevmRelayerSDKType };


