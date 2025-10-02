"use client";

import { Providers } from "@/app/providers";
import { WhisperApp } from "@/components/WhisperApp";

export default function Page() {
  return (
    <Providers>
      <div style={{ 
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #fff5f5 0%, #fff 50%, #fff9f5 100%)',
        padding: '20px'
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
        }}>
          <header style={{
            textAlign: 'center',
            padding: '40px 20px',
            marginBottom: '40px',
            background: 'linear-gradient(135deg, #ff6b6b 0%, #ff8e53 50%, #ffa07a 100%)',
            borderRadius: '20px',
            boxShadow: '0 10px 30px rgba(255, 107, 107, 0.3)',
          }}>
            <h1 style={{
              fontSize: '3rem',
              fontWeight: 'bold',
              margin: '0 0 10px 0',
              background: 'linear-gradient(135deg, #ffffff 0%, #ffe0e0 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              textShadow: '0 2px 10px rgba(0,0,0,0.1)',
            }}>
              🔒 WhisperChain
            </h1>
            <p style={{
              fontSize: '1.2rem',
              color: '#ffffff',
              margin: 0,
              opacity: 0.95,
              fontWeight: '500'
            }}>
              Secure Encrypted Messaging with Zama FHEVM
            </p>
          </header>
          <WhisperApp />
        </div>
      </div>
    </Providers>
  );
}


