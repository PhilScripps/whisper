"use client";

import React, { createContext, useContext, useMemo, useState } from "react";
import { GenericStringStorage } from "@/fhevm/GenericStringStorage";

type Ctx = { storage: GenericStringStorage };
const C = createContext<Ctx | undefined>(undefined);

export const InMemoryStorageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [storage] = useState(() => new GenericStringStorage());
  const value = useMemo(() => ({ storage }), [storage]);
  return <C.Provider value={value}>{children}</C.Provider>;
};

export const useInMemoryStorage = () => {
  const ctx = useContext(C);
  if (!ctx) throw new Error("useInMemoryStorage must be used within provider");
  return ctx;
};


