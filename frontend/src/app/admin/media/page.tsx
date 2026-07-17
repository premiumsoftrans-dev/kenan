import Image from "next/image";

const media = [
  "https://images.unsplash.com/photo-1509228468518-180dd4864904?w=400",
  "https://images.unsplash.com/photo-1456513080850-04116a84c791?w=400",
  "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=400",
  "https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=400",
  "https://images.unsplash.com/photo-1427504494785-3a9ca7044be6?w=400",
  "https://images.unsplash.com/photo-1461360228754-6e81c478b882?w=400",
];

export default function AdminMediaPage() {
  return (
    <div className="p-6 lg:p-10 space-y-6">
      <div className="flex flex-wrap justify-between gap-4">
        <h1 className="font-display text-2xl font-bold">Media kitabxanası</h1>
        <label className="cursor-pointer rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white">
          Fayl yüklə
          <input type="file" className="hidden" accept="image/*" />
        </label>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {media.map((src, i) => (
          <div key={i} className="relative aspect-square overflow-hidden rounded-xl border border-[var(--color-border)]">
            <Image src={src} alt={`Media ${i + 1}`} fill className="object-cover" sizes="200px" />
          </div>
        ))}
      </div>
    </div>
  );
}
