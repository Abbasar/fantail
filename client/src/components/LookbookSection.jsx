import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function LookbookSection({ onSelectCategory }) {
  const editorialHighlights = [
    {
      title: "Tactile Outerwear",
      sub: "Double-faced virgin wool & raw textures",
      category: "outerwear",
      img: "https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=900&q=80"
    },
    {
      title: "French Flax & Poplin",
      sub: "Effortless silhouettes for warm climates",
      category: "shirts",
      img: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80"
    },
    {
      title: "Tailored Architecture",
      sub: "Pleats, wide profiles & drape",
      category: "trousers",
      img: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=80"
    }
  ];

  return (
    <section className="my-16 sm:my-24">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-4 border-b border-slate-200">
        <div>
          <span className="text-[10px] uppercase tracking-[0.25em] text-slate-500 font-semibold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-slate-700" /> Editorial Lookbook • Volume IV
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif text-slate-900 mt-1">
            Silence in Proportion
          </h2>
        </div>
        <p className="text-xs text-slate-500 max-w-md mt-2 sm:mt-0 font-normal leading-relaxed">
          Stripped of ornamental excess, each silhouette is calibrated around drape, tactile raw fabrics, and understated presence.
        </p>
      </div>

      {/* 3-Column Editorial Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {editorialHighlights.map((item) => (
          <div
            key={item.title}
            onClick={() => onSelectCategory(item.category)}
            className="group relative bg-white border border-slate-200 rounded-sm shadow-sm hover:shadow-subtle-hover transition-all duration-300 overflow-hidden cursor-pointer flex flex-col justify-between"
          >
            <div className="aspect-[4/5] bg-slate-100 overflow-hidden relative">
              <img
                src={item.img}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

              <div className="absolute bottom-5 left-5 right-5 text-white">
                <span className="text-[10px] uppercase tracking-widest text-slate-300 font-medium">
                  Collection
                </span>
                <h3 className="text-lg font-serif text-white font-normal mt-0.5">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-300 font-light mt-1">
                  {item.sub}
                </p>

                <div className="mt-3 flex items-center gap-1.5 text-xs text-white font-medium uppercase tracking-wider group-hover:translate-x-1 transition-transform">
                  <span>Explore Line</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
