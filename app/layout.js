import "../styles/globals.css";
import "../styles/components.css";
import "../styles/admin.css";
import "../styles/loading.css";
import NavigationProgress from "@/components/NavigationProgress";
import { getSettings, siteUrl } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const s = await getSettings();
  const title = `${s.academy_name} – Live Online Chemistry Classes | Grade 11, 12, JEE & NEET`;
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: title, template: `%s | ${s.academy_name}` },
    description: s.description,
    keywords: [
      "online chemistry classes",
      "international chemistry tutoring",
      "Grade 11 chemistry",
      "Grade 12 chemistry",
      "JEE chemistry",
      "NEET chemistry",
      "chemistry tutor Dubai",
      "live chemistry classes on Zoom",
    ],
    openGraph: {
      title,
      description: s.description,
      siteName: s.academy_name,
      type: "website",
      ...(s.hero_image_url ? { images: [{ url: s.hero_image_url }] } : {}),
    },
    twitter: { card: "summary_large_image", title, description: s.description },
  };
}

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b1f3a",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap"
        />
      </head>
      <body>
        <NavigationProgress />
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
