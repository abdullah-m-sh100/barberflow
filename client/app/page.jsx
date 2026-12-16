import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Hero from '@/components/home/Hero';
import Services from '@/components/home/Services';
import Why from '@/components/home/Why';
import Visit from '@/components/home/Visit';

export default function Home() {
  return (
    <>
      <Header overlay />
      <main>
        <Hero />
        <Services />
        <Why />
        <Visit />
      </main>
      <Footer />
    </>
  );
}
