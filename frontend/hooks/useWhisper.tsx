"use client";

import { ethers } from "ethers";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FhevmInstance } from "@/fhevm/fhevmTypes";
import { FhevmDecryptionSignature } from "@/fhevm/FhevmDecryptionSignature";
import { GenericStringStorage } from "@/fhevm/GenericStringStorage";
import { WhisperABI } from "@/abi/WhisperABI";
import { WhisperAddresses } from "@/abi/WhisperAddresses";

type ClearMsg = { id: bigint; content32: (bigint | string | boolean)[]; read: bigint | string | boolean };

function getWhisperByChainId(chainId: number | undefined) {
  if (!chainId) return { abi: WhisperABI.abi } as const;
  const entry = WhisperAddresses[chainId.toString() as keyof typeof WhisperAddresses];
  if (!("address" in entry) || entry.address === ethers.ZeroAddress) {
    return { abi: WhisperABI.abi, chainId } as const;
  }
  return {
    address: entry.address as `0x${string}`,
    chainId: entry?.chainId ?? chainId,
    chainName: entry?.chainName,
    abi: WhisperABI.abi,
  } as const;
}

export const useWhisper = (parameters: {
  instance: FhevmInstance | undefined;
  fhevmDecryptionSignatureStorage: GenericStringStorage;
  chainId: number | undefined;
  ethersSigner: ethers.JsonRpcSigner | undefined;
  ethersReadonlyProvider: ethers.ContractRunner | undefined;
}) => {
  const { instance, fhevmDecryptionSignatureStorage, chainId, ethersSigner, ethersReadonlyProvider } = parameters;
  const [received, setReceived] = useState<bigint[] | undefined>(undefined);
  const [sent, setSent] = useState<bigint[] | undefined>(undefined);
  const [message, setMessage] = useState<string>("");
  const [decryptingIds, setDecryptingIds] = useState<bigint[]>([]);

  const w = useMemo(() => getWhisperByChainId(chainId), [chainId]);

  const contractRO = useMemo(() => {
    if (!w.address || !ethersReadonlyProvider) return undefined;
    return new ethers.Contract(w.address, w.abi, ethersReadonlyProvider);
  }, [w.address, w.abi, ethersReadonlyProvider]);

  const contractRW = useMemo(() => {
    if (!w.address || !ethersSigner) return undefined;
    return new ethers.Contract(w.address, w.abi, ethersSigner);
  }, [w.address, w.abi, ethersSigner]);

  const refreshLists = useCallback(async () => {
    const c: any = contractRW ?? contractRO;
    if (!c) return;
    try {
      const rec = await c.listReceived();
      const se = await c.listSent();
      setReceived(rec.map((x: any) => BigInt(x)));
      setSent(se.map((x: any) => BigInt(x)));
    } catch (e: any) {
      setMessage("list calls failed: " + e.message);
    }
  }, [contractRO, contractRW]);

  useEffect(() => {
    refreshLists();
  }, [refreshLists]);

  const sendWhisper = useCallback(
    async (to: string, contentBytes: Uint8Array, burnAfterRead: boolean) => {
      if (!instance || !contractRW || !ethersSigner) return;
      const addr = await ethersSigner.getAddress();
      const input = instance.createEncryptedInput(contractRW.target as string, addr);
      // pack content into 8x u32 (truncate/pad to 32 bytes)
      const c32 = new Uint8Array(32);
      c32.set(contentBytes.slice(0, 32));
      const dv = new DataView(new ArrayBuffer(32));
      for (let i = 0; i < 32; i++) dv.setUint8(i, c32[i]);
      for (let i = 0; i < 8; i++) {
        const v = dv.getUint32(i * 4, true);
        input.add32(v);
      }
      input.add8(burnAfterRead ? 1 : 0);

      const enc = await input.encrypt();
      const handles32 = enc.handles.slice(0, 8);
      const burnHandle = enc.handles[8];

      const tx = await contractRW.createWhisper(
        handles32,
        enc.inputProof,
        to
      );
      await tx.wait();
      await refreshLists();
    },
    [instance, contractRW, ethersSigner, refreshLists]
  );

  const decryptWhisper = useCallback(
    async (id: bigint) => {
      if (!instance || !contractRO || !ethersSigner || !w.address) return undefined;
      if (decryptingIds.includes(id)) return;
      setDecryptingIds((prev) => [...prev, id]);
      try {
        const sig = await FhevmDecryptionSignature.loadOrSign(
          instance,
          [w.address as `0x${string}`],
          ethersSigner,
          fhevmDecryptionSignatureStorage
        );
        if (!sig) {
          setMessage("Unable to build FHEVM decryption signature");
          return undefined;
        }

        const res = await contractRO.getWhisper(id);
        const [from, to, createdAt, chunks32, readFlag] = res as any;

        const items: { handle: string; contractAddress: string }[] = [];
        for (let i = 0; i < 8; i++) items.push({ handle: chunks32[i], contractAddress: w.address });
        items.push({ handle: readFlag, contractAddress: w.address });

        const clearMap = await instance.userDecrypt(
          items,
          sig.privateKey,
          sig.publicKey,
          sig.signature,
          sig.contractAddresses,
          sig.userAddress,
          sig.startTimestamp,
          sig.durationDays
        );

        const clear32: (bigint | string | boolean)[] = [];
        for (let i = 0; i < 8; i++) clear32.push(clearMap[chunks32[i]]);
        const read = clearMap[readFlag];
        return { id, content32: clear32, read } as ClearMsg;
      } finally {
        setDecryptingIds((prev) => prev.filter((x) => x !== id));
      }
    },
    [instance, contractRO, ethersSigner, w.address, fhevmDecryptionSignatureStorage, decryptingIds]
  );

  const markReadAndMaybeBurn = useCallback(
    async (id: bigint, burn: boolean) => {
      if (!instance || !contractRW || !ethersSigner || !w.address) return;
      const addr = await ethersSigner.getAddress();
      const input = instance.createEncryptedInput(w.address, addr);
      input.add8(burn ? 1 : 0);
      const enc = await input.encrypt();
      const tx = await contractRW.markReadAndMaybeBurn(id, enc.handles[0], enc.inputProof);
      await tx.wait();
    },
    [instance, contractRW, ethersSigner, w.address]
  );

  return {
    contractAddress: w.address,
    received,
    sent,
    refreshLists,
    sendWhisper,
    decryptWhisper,
    markReadAndMaybeBurn,
    message,
  };
};


