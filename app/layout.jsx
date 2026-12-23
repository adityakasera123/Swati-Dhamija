import {
  Big_Shoulders,
  Caveat,
  Plus_Jakarta_Sans,
  IBM_Plex_Mono,
} from 'next/font/google';
import { siteConfig } from '@/data/content';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { SmoothScrollProvider } from '@/components/providers/SmoothScrollProvider';
import { Header } from '@/components/ui/Header';
import './globals.scss';

const displayFont = Big_Shoulders({
  subsets: ['latin'],
  weight: ['700', '800', '900'],
  variable: '--font-display',
  display: 'swap',
});

const sansFont = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const handFont = Caveat({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-hand',
  display: 'swap',
});

const monoFont = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata = {
  title: siteConfig.seo.title,
  description: siteConfig.seo.description,
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      data-loading="true"
      suppressHydrationWarning
      className={`${displayFont.variable} ${sansFont.variable} ${handFont.variable} ${monoFont.variable}`}
    >
      <body>
        <ThemeProvider>
          <SmoothScrollProvider>
            <div className="editorial-grid" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="film-grain" aria-hidden="true" />
            <Header />
            <main id="top">{children}</main>
          </SmoothScrollProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
