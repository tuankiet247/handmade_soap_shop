export default function FilterBar({ categories, selected, onChange, vertical }) {
  return (
    <div
      className={`flex ${
        vertical ? "flex-col space-y-3" : "justify-center space-x-3"
      }`}
    >
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => onChange(cat)}
          className={`px-5 py-2 rounded-full font-medium border transition ${
            selected === cat
              ? "bg-amber-500 text-white border-amber-500"
              : "bg-white text-amber-700 border-amber-300 hover:bg-amber-100"
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
