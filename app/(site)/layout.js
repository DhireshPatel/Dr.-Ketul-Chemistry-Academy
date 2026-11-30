import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { getSettings } from '@/lib/data';

export const dynamic = 'force-dynamic';

export default async function SiteLayout({ children }) {
  const settings = await getSettings();
  return (
    <>
      <Navbar settings={settings} />
      <main id="main">{children}</main>
      <Footer settings={settings} />
    </>
  );
}
