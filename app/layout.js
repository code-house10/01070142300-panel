import { Cairo } from 'next/font/google';
import '@fortawesome/fontawesome-free/css/all.min.css'; // before globals.css so Tailwind utilities win, as in the original
import './globals.css';

// Self-hosted by Next (no request to Google at runtime, no render-blocking CSS).
const cairo = Cairo({ subsets: ['arabic', 'latin'], display: 'swap', variable: '--font-cairo' });

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <body className="bg-neutral-50 text-neutral-800">{children}</body>
    </html>
  );
}
