import type { Metadata, Viewport } from "next";
import { DM_Sans, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import Providers from "@/components/Providers";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Veyron — Sign in",
  description: "Sign in to Veyron",
  applicationName: "Veyron",
  appleWebApp: {
    capable: true,
    title: "Veyron",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Lets the env(safe-area-inset-*) paddings see the notch and home bar.
  viewportFit: "cover",
  // No themeColor here: Next would reset it to one fixed colour on every page
  // change. THEME_BOOT creates the tag and applyColorTheme() keeps it current.
};

const THEME_BOOT = `(function(){try{var t=matchMedia('(max-width: 1023px)').matches?localStorage.getItem('veyron.phone-color-theme'):localStorage.getItem('veyron.color-theme')||localStorage.getItem('thinktank.color-theme');if(t!=='black-white'&&t!=='shades'&&t!=='studio')t='studio';var r=document.documentElement;var a=t==='black-white'?'dark':'light';var c=t==='black-white'?'theme-black-white':t==='shades'?'theme-shades':'theme-studio';r.dataset.colorTheme=t;r.classList.remove('theme-black-white','theme-shades','theme-studio','light','dark');r.classList.add(c,a);var map={studio:{background:'#f5f6f8',foreground:'#1a1c22',card:'#ffffff',accent:'#d4e971','sidebar-bg':'#1a1c22',muted:'#eef0f3','header-bg':'#f5f6f8',inverse:'#1a1c22'},'black-white':{background:'#000000',foreground:'#f5f5f5',card:'#0a0a0a',accent:'#00ff88','sidebar-bg':'#050505',muted:'#141414','header-bg':'#050505',inverse:'#141414'},shades:{background:'#f3eee6',foreground:'#2c2622',card:'#faf7f2',accent:'#c18f5c','sidebar-bg':'#ebe4d8',muted:'#ebe4d8','header-bg':'#efe8dc',inverse:'#3b342f'}};var v=map[t]||map.studio;Object.keys(v).forEach(function(k){r.style.setProperty('--'+k,v[k]);});var m=document.createElement('meta');m.name='theme-color';m.content=v.background;document.head.appendChild(m);localStorage.setItem('theme',a);}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      // The font variables belong here: globals.css reads them on <html>.
      className={`${dmSans.variable} ${geistMono.variable} theme-studio light`}
      data-color-theme="studio"
      suppressHydrationWarning
    >
      <body
        className="antialiased"
        suppressHydrationWarning
      >
        <Script id="veyron-theme-boot" strategy="beforeInteractive">
          {THEME_BOOT}
        </Script>
        <Providers>{children}</Providers>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
