import { Bolt } from 'lucide-react';

export default function Header() {
  return (
    <header className="border-b border-white/10 bg-black/30 backdrop-blur-lg">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bolt className="text-[#F0B90B] w-6 h-6" />
          <span className="text-xl font-bold text-white">Afri<span className="text-[#F0B90B]">Sats</span></span>
        </div>
        <div className="flex items-center gap-6">
          <span className="text-xs text-green-400 flex items-center gap-1">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
            Lightning Network Connected
          </span>
        </div>
      </div>
    </header>
  );
}
