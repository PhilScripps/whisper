"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

type MetaMaskContextType = {
  provider: any | undefined;
  chainId: number | undefined;
  accounts: string[] | undefined;
  isConnected: boolean;
  error: Error | undefined;
  connect: () => void;
};

const MetaMaskContext = createContext<MetaMaskContextType | undefined>(undefined);

export const MetaMaskProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [provider, setProvider] = useState<any | undefined>(undefined);
  const [chainId, setChainId] = useState<number | undefined>(undefined);
  const [accounts, setAccounts] = useState<string[] | undefined>(undefined);
  const [error, setError] = useState<Error | undefined>(undefined);

  useEffect(() => {
    if (typeof window !== "undefined" && (window as any).ethereum) {
      setProvider((window as any).ethereum);
    }
  }, []);

  const connect = useCallback(async () => {
    try {
      if (!provider) return;
      const accts = await provider.request({ method: "eth_requestAccounts" });
      setAccounts(accts);
      const cidHex = await provider.request({ method: "eth_chainId" });
      setChainId(parseInt(cidHex, 16));
    } catch (e: any) {
      setError(e);
    }
  }, [provider]);

  useEffect(() => {
    if (!provider) return;
    const handleChainChanged = (cid: string) => setChainId(parseInt(cid, 16));
    const handleAccountsChanged = (accs: string[]) => setAccounts(accs);
    provider.on?.("chainChanged", handleChainChanged);
    provider.on?.("accountsChanged", handleAccountsChanged);
    return () => {
      provider.removeListener?.("chainChanged", handleChainChanged);
      provider.removeListener?.("accountsChanged", handleAccountsChanged);
    };
  }, [provider]);

  const value = useMemo<MetaMaskContextType>(() => ({
    provider,
    chainId,
    accounts,
    isConnected: Boolean(provider && accounts && accounts.length > 0 && chainId),
    error,
    connect,
  }), [provider, chainId, accounts, error, connect]);

  return (
    <MetaMaskContext.Provider value={value}>{children}</MetaMaskContext.Provider>
  );
};

export const useMetaMask = () => {
  const ctx = useContext(MetaMaskContext);
  if (!ctx) throw new Error("useMetaMask must be used within MetaMaskProvider");
  return ctx;
};


