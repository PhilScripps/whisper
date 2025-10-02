export const metadata = {
  title: "WhisperChain - Secure Encrypted Messaging",
  description: "Decentralized encrypted messaging powered by Zama FHEVM",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body style={{ 
        margin: 0, 
        padding: 0, 
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
        backgroundColor: '#ffffff',
        color: '#333333',
        minHeight: '100vh'
      }}>
        {children}
      </body>
    </html>
  );
}


