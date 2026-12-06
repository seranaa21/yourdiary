import './globals.css';

export const metadata = {
  title: 'Teman Bicara AI | Ruang Curhat Natural & Healing Planner Indonesia Terpisah',
  description: 'Aplikasi web pendamping emosional berbasis AI dengan ruang terpisah: Analitik & Check-In, Ruang Curhat Natural, Healing Planner Indonesia (Maps & Budget), dan Doctor Readiness Report.',
  manifest: '/manifest.json',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="antialiased selection:bg-pink-200 selection:text-indigo-950">
        {children}
      </body>
    </html>
  );
}
