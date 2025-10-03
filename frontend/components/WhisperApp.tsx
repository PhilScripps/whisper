"use client";

import React, { useMemo, useState } from "react";
import { useMetaMaskEthersSigner } from "@/hooks/metamask/useMetaMaskEthersSigner";
import { useInMemoryStorage } from "@/hooks/useInMemoryStorage";
import { useFhevm } from "@/fhevm/useFhevm";
import { useWhisper } from "@/hooks/useWhisper";

const styles = {
  card: {
    background: '#ffffff',
    borderRadius: '16px',
    padding: '28px',
    marginBottom: '24px',
    boxShadow: '0 4px 20px rgba(255, 107, 107, 0.1)',
    border: '1px solid rgba(255, 182, 193, 0.2)',
  },
  infoCard: {
    background: 'linear-gradient(135deg, #fff5f5 0%, #ffffff 100%)',
    borderRadius: '16px',
    padding: '24px',
    marginBottom: '24px',
    boxShadow: '0 2px 12px rgba(255, 107, 107, 0.08)',
    border: '1px solid rgba(255, 182, 193, 0.3)',
  },
  title: {
    fontSize: '1.75rem',
    fontWeight: '700',
    background: 'linear-gradient(135deg, #ff6b6b 0%, #ff8e53 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    marginBottom: '20px',
    marginTop: '0',
  },
  input: {
    width: '100%',
    padding: '14px 18px',
    fontSize: '1rem',
    border: '2px solid rgba(255, 182, 193, 0.3)',
    borderRadius: '12px',
    marginBottom: '16px',
    outline: 'none',
    transition: 'all 0.3s ease',
    backgroundColor: '#ffffff',
    color: '#333333',
    boxSizing: 'border-box' as const,
  },
  textarea: {
    width: '100%',
    padding: '14px 18px',
    fontSize: '1rem',
    border: '2px solid rgba(255, 182, 193, 0.3)',
    borderRadius: '12px',
    marginBottom: '16px',
    outline: 'none',
    transition: 'all 0.3s ease',
    resize: 'vertical' as const,
    minHeight: '120px',
    fontFamily: 'inherit',
    backgroundColor: '#ffffff',
    color: '#333333',
    boxSizing: 'border-box' as const,
  },
  button: {
    padding: '12px 28px',
    fontSize: '1rem',
    fontWeight: '600',
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    background: 'linear-gradient(135deg, #ff6b6b 0%, #ff8e53 100%)',
    color: '#ffffff',
    boxShadow: '0 4px 15px rgba(255, 107, 107, 0.3)',
  },
  buttonSecondary: {
    padding: '10px 20px',
    fontSize: '0.9rem',
    fontWeight: '600',
    border: '2px solid #ff6b6b',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    background: '#ffffff',
    color: '#ff6b6b',
    marginRight: '8px',
    marginTop: '8px',
  },
  buttonSmall: {
    padding: '8px 16px',
    fontSize: '0.85rem',
    fontWeight: '600',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    marginRight: '8px',
    background: 'linear-gradient(135deg, #ffb6c1 0%, #ffa07a 100%)',
    color: '#ffffff',
  },
  connectButton: {
    padding: '16px 48px',
    fontSize: '1.2rem',
    fontWeight: '700',
    border: 'none',
    borderRadius: '14px',
    cursor: 'pointer',
    background: 'linear-gradient(135deg, #ff6b6b 0%, #ff8e53 100%)',
    color: '#ffffff',
    boxShadow: '0 6px 25px rgba(255, 107, 107, 0.4)',
    transition: 'all 0.3s ease',
  },
  infoText: {
    fontSize: '0.95rem',
    color: '#555555',
    marginBottom: '10px',
    lineHeight: '1.6',
  },
  badge: {
    display: 'inline-block',
    padding: '6px 14px',
    borderRadius: '20px',
    fontSize: '0.85rem',
    fontWeight: '600',
    background: 'linear-gradient(135deg, #ffb6c1 0%, #ffa07a 100%)',
    color: '#ffffff',
    marginLeft: '10px',
  },
  messageItem: {
    background: 'linear-gradient(135deg, #fff9f9 0%, #fffbf5 100%)',
    padding: '20px',
    borderRadius: '12px',
    marginBottom: '12px',
    border: '1px solid rgba(255, 182, 193, 0.2)',
    boxShadow: '0 2px 8px rgba(255, 107, 107, 0.05)',
  },
  checkbox: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '20px',
    fontSize: '1rem',
    color: '#555555',
    cursor: 'pointer',
  },
  decryptedBox: {
    background: 'linear-gradient(135deg, #fff5f5 0%, #fffbf5 100%)',
    padding: '24px',
    borderRadius: '12px',
    fontSize: '1.05rem',
    color: '#333333',
    lineHeight: '1.8',
    border: '2px solid rgba(255, 182, 193, 0.3)',
    minHeight: '100px',
    whiteSpace: 'pre-wrap' as const,
    wordBreak: 'break-word' as const,
    fontFamily: 'Monaco, "Courier New", monospace',
  },
};

export const WhisperApp: React.FC = () => {
  const { storage: fhevmDecryptionSignatureStorage } = useInMemoryStorage();
  const {
    provider,
    chainId,
    accounts,
    isConnected,
    connect,
    ethersSigner,
    ethersReadonlyProvider,
    initialMockChains,
  } = useMetaMaskEthersSigner();

  const { instance, status, error } = useFhevm({
    provider,
    chainId,
    initialMockChains,
    enabled: true,
  });

  const whisper = useWhisper({
    instance,
    fhevmDecryptionSignatureStorage,
    chainId,
    ethersSigner,
    ethersReadonlyProvider,
  });

  const [to, setTo] = useState<string>("");
  const [msg, setMsg] = useState<string>("");
  const [burn, setBurn] = useState<boolean>(false);
  const [decrypted, setDecrypted] = useState<any | undefined>(undefined);

  const canSend = useMemo(() => {
    return instance && ethersSigner && to && msg;
  }, [instance, ethersSigner, to, msg]);

  if (!isConnected) {
    return (
      <div style={{
        ...styles.card,
        textAlign: 'center',
        padding: '60px 40px',
        maxWidth: '500px',
        margin: '0 auto',
      }}>
        <div style={{ fontSize: '4rem', marginBottom: '20px' }}>🦊</div>
        <h2 style={{
          fontSize: '1.8rem',
          fontWeight: '700',
          background: 'linear-gradient(135deg, #ff6b6b 0%, #ff8e53 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          marginBottom: '16px',
        }}>
          Connect Your Wallet
        </h2>
        <p style={{ color: '#666666', marginBottom: '32px', fontSize: '1.05rem' }}>
          Please connect your MetaMask wallet to start using WhisperChain
        </p>
        <button 
          onClick={connect}
          style={styles.connectButton}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 8px 30px rgba(255, 107, 107, 0.5)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 6px 25px rgba(255, 107, 107, 0.4)';
          }}
        >
          Connect MetaMask
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Status Info Card */}
      <div style={styles.infoCard}>
        <h3 style={{
          fontSize: '1.3rem',
          fontWeight: '600',
          color: '#ff6b6b',
          marginTop: '0',
          marginBottom: '16px',
        }}>
          📊 Connection Status
        </h3>
        <div style={styles.infoText}>
          <strong style={{ color: '#ff6b6b' }}>FHEVM Status:</strong> 
          <span style={styles.badge}>{status}</span>
        </div>
        {error && (
          <div style={{ ...styles.infoText, color: '#d63031' }}>
            <strong>⚠️ Error:</strong> {error.message}
          </div>
        )}
        <div style={styles.infoText}>
          <strong style={{ color: '#ff6b6b' }}>Account:</strong> {accounts && accounts.length > 0 ? accounts[0] : "N/A"}
        </div>
        <div style={styles.infoText}>
          <strong style={{ color: '#ff6b6b' }}>Contract:</strong> {whisper.contractAddress ?? "Not deployed"}
        </div>
      </div>

      {/* Send Whisper Card */}
      <div style={styles.card}>
        <h2 style={styles.title}>✉️ Send Encrypted Message</h2>
        <div style={{ marginBottom: '12px' }}>
          <label style={{ 
            display: 'block', 
            marginBottom: '8px', 
            fontWeight: '600', 
            color: '#555555',
            fontSize: '0.95rem'
          }}>
            Recipient Address
          </label>
          <input
            placeholder="Enter recipient address (0x...)"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            style={styles.input}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = '#ff6b6b';
              e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255, 107, 107, 0.1)';
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255, 182, 193, 0.3)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          />
        </div>
        <div style={{ marginBottom: '12px' }}>
          <label style={{ 
            display: 'block', 
            marginBottom: '8px', 
            fontWeight: '600', 
            color: '#555555',
            fontSize: '0.95rem'
          }}>
            Your Message (Max 64 bytes)
          </label>
          <textarea
            placeholder="Type your secret message here..."
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            style={styles.textarea}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = '#ff6b6b';
              e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255, 107, 107, 0.1)';
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255, 182, 193, 0.3)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          />
        </div>
        <label style={styles.checkbox}>
          <input 
            type="checkbox" 
            checked={burn} 
            onChange={(e) => setBurn(e.target.checked)}
            style={{ 
              marginRight: '10px',
              width: '18px',
              height: '18px',
              cursor: 'pointer',
              accentColor: '#ff6b6b'
            }}
          />
          🔥 Burn after read (self-destruct message)
        </label>
        <button
          disabled={!canSend}
          onClick={async () => {
            const bytes = new TextEncoder().encode(msg);
            await whisper.sendWhisper(to, bytes, burn);
            setMsg("");
          }}
          style={{
            ...styles.button,
            opacity: !canSend ? 0.5 : 1,
            cursor: !canSend ? 'not-allowed' : 'pointer',
          }}
          onMouseEnter={(e) => {
            if (canSend) {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 20px rgba(255, 107, 107, 0.4)';
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 15px rgba(255, 107, 107, 0.3)';
          }}
        >
          🚀 Send Encrypted Message
        </button>
      </div>

      {/* Inbox Card */}
      <div style={styles.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ ...styles.title, marginBottom: '0' }}>📬 My Inbox</h2>
          <button 
            onClick={whisper.refreshLists}
            style={styles.buttonSecondary}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#ff6b6b';
              e.currentTarget.style.color = '#ffffff';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#ffffff';
              e.currentTarget.style.color = '#ff6b6b';
            }}
          >
            🔄 Refresh
          </button>
        </div>
        
        {(!whisper.received || whisper.received.length === 0) ? (
          <div style={{
            textAlign: 'center',
            padding: '40px 20px',
            color: '#999999',
            fontSize: '1.1rem'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '12px' }}>📭</div>
            <p>No messages yet</p>
          </div>
        ) : (
          <div>
            {whisper.received.map((id) => (
              <div key={id.toString()} style={styles.messageItem}>
                <div style={{ 
                  fontSize: '0.9rem', 
                  color: '#888888', 
                  marginBottom: '12px',
                  fontWeight: '600'
                }}>
                  💌 Message ID: {id.toString()}
                </div>
                <div>
                  <button
                    onClick={async () => {
                      const r = await whisper.decryptWhisper(id);
                      if (r) setDecrypted(r);
                    }}
                    style={styles.buttonSmall}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-1px)';
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(255, 182, 193, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    🔓 Decrypt
                  </button>
                  <button 
                    onClick={async () => whisper.markReadAndMaybeBurn(id, true)}
                    style={styles.buttonSmall}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-1px)';
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(255, 182, 193, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    🔥 Read & Burn
                  </button>
                  <button 
                    onClick={async () => whisper.markReadAndMaybeBurn(id, false)}
                    style={styles.buttonSmall}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-1px)';
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(255, 182, 193, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    ✅ Mark Read
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Decrypted Message Card */}
      <div style={styles.card}>
        <h2 style={styles.title}>🔐 Decrypted Message</h2>
        <div style={styles.decryptedBox}>
          {decrypted
            ? (() => {
                const toNumber = (v: any) => (typeof v === "bigint" ? Number(v) : typeof v === "number" ? v : typeof v === "boolean" ? (v ? 1 : 0) : typeof v === "string" ? Number(v) : 0);
                const isAllZero = () => {
                  for (let i = 0; i < 8; i++) {
                    if (toNumber(decrypted.content32[i]) !== 0) return false;
                  }
                  return true;
                };
                const readVal = toNumber(decrypted.read);
                if (readVal === 1 && isAllZero()) {
                  return "🔥 This message has been burned and is no longer available.";
                }
                // Decode first 32 bytes from 8x u32
                const arr = new Uint8Array(32);
                for (let i = 0; i < 8; i++) {
                  const n = toNumber(decrypted.content32[i]);
                  arr[i * 4 + 0] = (n >>> 0) & 0xff;
                  arr[i * 4 + 1] = (n >>> 8) & 0xff;
                  arr[i * 4 + 2] = (n >>> 16) & 0xff;
                  arr[i * 4 + 3] = (n >>> 24) & 0xff;
                }
                return new TextDecoder().decode(arr).replace(/\u0000+$/, "");
              })()
            : "No message decrypted yet. Select a message from your inbox to decrypt it."}
        </div>
      </div>
    </div>
  );
};


