import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });

const description =
  "Today's astronomy picture, Earth from space, new photos from Mars, passing asteroids and newly listed planets, straight from NASA's live feeds.";

const metadataBase = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),
);

export const metadata: Metadata = {
  metadataBase,
  title: { default: "Copernicus: what's new from NASA today", template: "%s | Copernicus" },
  description,
  manifest: "/manifest.json",
  authors: [{ name: "Noru Labs", url: "https://github.com/NoruLabs" }],
  icons: {
    icon: [
      { url: "/copernicus.png", media: "(prefers-color-scheme: light)" },
      { url: "/copernicus_black.png", media: "(prefers-color-scheme: dark)" },
    ],
  },
  openGraph: {
    title: "Copernicus",
    description,
    siteName: "Copernicus",
    type: "website",
    images: [{ url: "/copernicus.png", width: 400, height: 400, alt: "Copernicus" }],
  },
  twitter: { card: "summary", title: "Copernicus", description, images: ["/copernicus.png"] },
};

export const viewport: Viewport = { themeColor: "#FDFDFC" };

const themeScript = `
  try {
    const stored = localStorage.getItem("copernicus-theme");
    const dark = stored === "dark" || (!stored && matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#111111" : "#FDFDFC");
  } catch {}
`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={inter.variable}>
        <a href="#main-content" className="skip-to-content">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
