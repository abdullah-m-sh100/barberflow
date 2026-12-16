import Header from '@/components/Header';
import Hero from '@/components/Hero';
import ServiceMenu from '@/components/ServiceMenu';
import Reasons from '@/components/Reasons';
import { Hours, Footer } from '@/components/HoursAndFooter';

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <ServiceMenu />
        <Reasons />
        <Hours />
      </main>
      <Footer />
    </>
  );
}
