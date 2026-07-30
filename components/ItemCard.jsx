export default function ItemCard({ item, onBuy }) {
  return (
    <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-xl p-6 hover:border-[#F0B90B]/50 transition-all">
      <div className="flex items-start justify-between">
        <div>
          <span className="text-2xl">{item.flag}</span>
          <h3 className="text-lg font-bold text-white mt-2">{item.title}</h3>
          <p className="text-sm text-gray-400">{item.seller}</p>
          <p className="text-xs text-gray-500 mt-1">{item.country}</p>
        </div>
        <div className="text-right">
          <p className="text-xl font-bold text-[#F0B90B]">{item.price_sats.toLocaleString()} sats</p>
          <p className="text-xs text-gray-500">~${(item.price_sats / 100000 * 100).toFixed(2)}</p>
        </div>
      </div>
      <p className="text-sm text-gray-300 mt-3">{item.description}</p>
      <button
        onClick={() => onBuy(item)}
        className="mt-4 w-full bg-[#F0B90B] text-black font-bold py-2 rounded-lg hover:bg-[#D4A000] transition"
      >
        Buy with Lightning ⚡️
      </button>
    </div>
  );
}
