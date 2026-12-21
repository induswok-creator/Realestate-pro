import './globals.css';

export const metadata = {
  title: 'PropDesk — WhatsApp to Listings for Real Estate Agents',
  description:
    'Paste WhatsApp property messages, auto-extract details, search your inventory, share property links and auto-drafted WhatsApp messages with clients.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0f172a',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-800 antialiased">{children}</body>
    </html>
  );
}
