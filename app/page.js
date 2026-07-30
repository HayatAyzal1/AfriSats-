'use client';
import { useState } from 'react';
import Header from '../components/Header';
import ItemCard from '../components/ItemCard';
import CheckoutModal from '../components/CheckoutModal';

// Mock data
const items = [
  {
    id: "item-1",
    title: "Ethio-Tech SVG Heritage Logo Pack",
    category: "Design",
    country: "Ethiopia",
    flag: "🇪🇹",
    code: "et",
    seller: "Abebe Tech Lab (Addis Ababa)",
    price_sats: 2500,
    description: "50 custom vector icons inspired by traditional Ethiopian art.",
    digital_asset_url: "#"
  },
  {
    id: "item-2",
    title: "Python Script Debugging & Code Review",
    category: "Development",
    country: "Kenya",
    flag: "🇰🇪",
    code: "ke",
    seller: "Nanjala Devs (Nairobi)",
    price_sats: 5000,
    description: "30-minute async review for Django/Express backend code.",
    digital_asset_url: "#"
  },
  {
    id: "item-3",
    title: "Nollywood Style Audio Sound Effects Pack",
    category: "Audio",
    country: "Nigeria",
    flag: "🇳🇬",
    code: "ng",
    seller: "Chidi Beats (Lagos)",
    price_sats: 3500,
    description: "100+ royalty-free Afrobeat drums and cinematic sound FX.",
    digital_asset_url: "#"
  },
  {
    id: "item-4",
    title: "English-to-Swahili Localized Copywriting",
    category: "Translation",
    country: "Tanzania",
    flag: "🇹🇿",
    code: "tz",
    seller: "Baraka Translations (Dar es Salaam)",
    price_sats: 4000,
    description: "Professional translation of 500-word app descriptions.",
    digital_asset_url: "#"
  }
];

export default function Home() {
  const [selectedItem, setSelectedItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleBuy = (item) => {
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/10 to-gray-900 text-white">
      <Header />
      <main className="max-w-7xl mx-auto px-4 py-8">
        
        {/* HERO SECTION */}
        <section className="text-center py-12 md:py-20">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
            Borderless Pan-African <br className="hidden sm:block" />
            <span className="text-[#F0B90B]">Digital Trade ⚡️</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto mb-10">
            Eliminate 15% wire fees and 3-day delays. African developers, designers, and 
            artisans list micro-services directly priced in Satoshis for instant, 
            frictionless cross-border settlement.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => document.getElementById('marketplace-grid').scrollIntoView({ behavior: 'smooth' })}
              className="px-8 py-3 bg-[#F0B90B] text-black font-bold rounded-lg hover:bg-[#D4A000] transition text-lg"
            >
              Explore Services →
            </button>
            <button 
              className="px-8 py-3 border border-white/20 text-white rounded-lg hover:bg-white/10 transition text-lg"
            >
              How it Works
            </button>
          </div>
        </section>

        {/* KEY METRICS SECTION */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12 max-w-4xl mx-auto">
          <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-xl p-6 text-center">
            <div className="text-2xl font-bold text-[#F0B90B]">&lt; 1 Second</div>
            <div className="text-sm text-gray-400 mt-1">Avg Settlement</div>
          </div>
          <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-xl p-6 text-center">
            <div className="text-2xl font-bold text-[#F0B90B]">0.00% Fee</div>
            <div className="text-sm text-gray-400 mt-1">Cross-Border FX</div>
          </div>
          <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-xl p-6 text-center">
            <div className="text-2xl font-bold text-[#F0B90B]">10+</div>
            <div className="text-sm text-gray-400 mt-1">Supported Countries</div>
          </div>
          <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-xl p-6 text-center">
            <div className="text-2xl font-bold text-[#F0B90B]">⚡️</div>
            <div className="text-sm text-gray-400 mt-1">LNbits Engine</div>
          </div>
        </section>

        {/* MARKETPLACE GRID */}
        <section id="marketplace-grid">
          <h2 className="text-3xl font-bold text-white mb-2 text-center">Digital Services</h2>
          <p className="text-gray-400 mb-8 text-center">Pan-African services priced in Satoshis</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map(item => (
              <ItemCard key={item.id} item={item} onBuy={handleBuy} />
            ))}
          </div>
        </section>
      </main>
      <CheckoutModal
        item={selectedItem}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
