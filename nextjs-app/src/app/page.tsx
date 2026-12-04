import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: "L+R — Earbud DeFi Guardian",
  description: 'Two AI agents in your earbuds, protecting your DeFi loans 24/7. Built for ETHGlobal Agentic Markets 2026.',
}

import Header from '@/components/Header';
import Background from '@/components/Background';
import Hero from '@/components/sections/Hero';
import Agentic from '@/components/sections/Agentic';
import Sidekick from '@/components/sections/Sidekick';
import Online from '@/components/sections/Online';
import Retail from '@/components/sections/Retail';
import Marketing from '@/components/sections/Marketing';
import Operations from '@/components/sections/Operations';
import ShopApp from '@/components/sections/ShopApp';
import Payments from '@/components/sections/Payments';
import Finance from '@/components/sections/Finance';
import Developer from '@/components/sections/Developer';
import Footer from '@/components/Footer';
import PillNav from '@/components/PillNav';

export default function Home() {
  return (
    <>
      <Background />
      <main>
        <Header />
      <Hero />
      <Agentic />
      <Sidekick />
      <Online />
      <Retail />
      <Marketing />
      <Operations />
      <ShopApp />
      <Payments />
      <Finance />
      <Developer />
      <Footer />
      </main>
      <PillNav />
    </>
  )
}
