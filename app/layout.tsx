import './globals.css';
import BlockBlastGame from './page';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-obsidian">
        {children}
      </body>
    </html>
  );
}
