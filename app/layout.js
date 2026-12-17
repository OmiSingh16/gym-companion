import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import ThemeProvider from '@/providers/ThemeProvider';
import DeviceProvider from '@/providers/DeviceProvider';
import ToastProvider from '@/providers/ToastProvider';
import AppShell from '@/components/layout/AppShell';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata = {
  title: 'Gym Companion',
  description: 'Personal gym management — exercises, workouts, diet, progress.',
};

const themeScript = `
(function() {
  try {
    var stored = localStorage.getItem('gym-companion:theme');
    var theme = stored || 'dark';
    if (theme === 'system') {
      theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();
`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-tooltip focus:px-3 focus:py-2 focus:rounded-md focus:bg-bg-elevated focus:text-text-primary focus:border focus:border-border-strong text-body"
        >
          Skip to main content
        </a>
        <ThemeProvider>
          <DeviceProvider>
            <ToastProvider>
              <AppShell>{children}</AppShell>
            </ToastProvider>
          </DeviceProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}