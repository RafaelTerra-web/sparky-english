import type { Metadata, Viewport } from "next";
import { OPENING_MASCOT_KEY } from "@/lib/opening-mascot";
import { AppViewportGuard } from "@/components/app-viewport-guard";
import { Geist, Geist_Mono, Space_Grotesk, Chakra_Petch, Fredoka } from "next/font/google";
import "./globals.css";
import "./design-tokens.css";
import "./course.css";
import "./learning.css";
import "./shop.css";
import "./interface.css";
import "./performance.css";
import "./study-remap.css";
import "./motion.css";
import "./glass.css";
import "./opening.css";
import "./lesson-delight.css";
import "./quick-journey.css";
import "./interface-polish.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const musicGrotesk = Space_Grotesk({ variable: '--font-music-grotesk', subsets: ['latin'], preload: false });
const musicCyberpunk = Chakra_Petch({ variable: '--font-music-cyberpunk', subsets: ['latin'], weight: ['500', '600', '700'], preload: false });
const currencyFont = Fredoka({ variable: '--font-currency', subsets: ['latin'], weight: '500', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ??
      (process.env.NODE_ENV === "production" ? "https://sparky-english-iota.vercel.app" : "http://localhost:3200"),
  ),
  title: "Sparky English",
  description: "Inglês para falantes de português do Brasil. Explicações em PT-BR, exemplos e prática em inglês.",
  applicationName: "Sparky English",
  appleWebApp: { capable: true, title: "Sparky English", statusBarStyle: "default" },
  icons: {
    icon: [{ url: "/icons/sparky-192-v2.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/icons/apple-touch-icon-v2.png", sizes: "180x180", type: "image/png" }],
  },
  formatDetection: { telephone: false },
  openGraph: {
    title: "Sparky English",
    description: "Inglês para falantes de português do Brasil.",
    locale: "pt_BR",
    type: "website",
  },
  twitter: { card: "summary" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  minimumScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${musicGrotesk.variable} ${musicCyberpunk.variable} ${currencyFont.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{document.documentElement.dataset.openingSeen=localStorage.getItem('sparky-opening-seen-v4')==='1'?'true':'false';document.documentElement.dataset.openingMascot=localStorage.getItem('${OPENING_MASCOT_KEY}')==='pinky'?'pinky':'sparky'}catch(e){document.documentElement.dataset.openingSeen='false';document.documentElement.dataset.openingMascot='sparky'}})()`,
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var raw=localStorage.getItem('sparky-appearance-v1'),v=raw?JSON.parse(raw):null,old=localStorage.getItem('sparky-color-theme'),palettes=['sparky','beatrice','ocean','sunset','graphite'],modes=['system','light','dark'],p=v&&palettes.indexOf(v.palette)>-1?v.palette:'sparky',m=v&&modes.indexOf(v.mode)>-1?v.mode:(old==='light'||old==='dark'?old:'system'),d=m==='dark'||(m==='system'&&matchMedia('(prefers-color-scheme: dark)').matches),scheme=d?'dark':'light',colors={sparky:['#f6f3ed','#090d0b'],beatrice:['#f7f3fb','#09080a'],ocean:['#eff7fa','#050c10'],sunset:['#fff4ef','#100909'],graphite:['#f3f4f6','#080a0d']},color=colors[p][d?1:0],syncMeta=function(name,val){var metas=document.querySelectorAll('meta[name="'+name+'"]'),meta=metas[0];if(!meta){meta=document.createElement('meta');meta.name=name;document.head.appendChild(meta)}meta.removeAttribute('media');meta.content=val;for(var i=1;i<metas.length;i++)metas[i].remove()},sync=function(){syncMeta('theme-color',color);syncMeta('color-scheme',scheme)};document.documentElement.dataset.palette=p;document.documentElement.dataset.theme=scheme;document.documentElement.style.colorScheme=scheme;document.documentElement.style.backgroundColor=color;sync();document.addEventListener('DOMContentLoaded',sync,{once:true})}catch(e){document.documentElement.dataset.palette='sparky';document.documentElement.dataset.theme='light'}})()`,
          }}
        />
      </head>
      {/* Browser accessibility/translation extensions may annotate <body>
          before React hydrates. Keep suppression scoped to this root element;
          mismatches inside the application tree must still surface. */}
      <body suppressHydrationWarning>
        <AppViewportGuard />
        {children}
      </body>
    </html>
  );
}
