import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Layers } from 'lucide-react';
import CategoryIcon from './CategoryIcon';

export default function CategorySidebar({
  categories,
  selectedCategory,
  selectedSubcategory,
  onSelectCategory,
  onSelectSubcategory,
  lang,
  t,
}) {
  const [expanded, setExpanded] = useState(() => {
    const init = {};
    for (const c of categories) init[c.id] = c.id === selectedCategory;
    return init;
  });

  const totalCount = categories.reduce((sum, c) => sum + (Number(c.product_count) || 0), 0);

  function handleCategoryClick(catId) {
    onSelectCategory(catId);
    onSelectSubcategory('all');
    if (catId !== 'all') {
      setExpanded((prev) => ({ ...prev, [catId]: true }));
    }
  }

  function toggleExpand(e, catId) {
    e.stopPropagation();
    setExpanded((prev) => ({ ...prev, [catId]: !prev[catId] }));
  }

  return (
    <aside className="hidden lg:block w-72 shrink-0">
      <div className="sticky top-24 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#13131a] p-4 shadow-sm space-y-2 max-h-[calc(100vh-7rem)] overflow-y-auto">
        <div className="flex items-center gap-2 px-2 pb-2 border-b border-zinc-200 dark:border-zinc-800">
          <Layers className="w-4 h-4 text-red-600" />
          <span className="text-xs font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            {lang === 'bn' ? 'ক্যাটাগরি ও সাব-ক্যাটাগরি' : 'Categories & Aisles'}
          </span>
        </div>

        {/* All Items */}
        <button
          onClick={() => handleCategoryClick('all')}
          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-all ${
            selectedCategory === 'all'
              ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
              : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/70'
          }`}
        >
          <span className="flex items-center gap-2.5">
            <span className="text-xl leading-none shrink-0">🛒</span>
            <span>{t.allCategories}</span>
          </span>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
              selectedCategory === 'all'
                ? 'bg-white/20 text-white'
                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400'
            }`}
          >
            {totalCount}
          </span>
        </button>

        {/* Category Tree */}
        <div className="space-y-1">
          {categories.map((cat) => {
            const isCatActive = selectedCategory === cat.id;
            const isOpen = expanded[cat.id] || isCatActive;
            const subs = cat.subcategories || [];

            return (
              <div key={cat.id} className="space-y-1">
                <div
                  className={`flex items-center justify-between rounded-xl transition-all ${
                    isCatActive && selectedSubcategory === 'all'
                      ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                      : isCatActive
                        ? 'bg-red-500/10 text-red-600 dark:text-red-400'
                        : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/70'
                  }`}
                >
                  <button
                    onClick={() => handleCategoryClick(cat.id)}
                    className="flex-1 flex items-center gap-2.5 px-3 py-2.5 text-left text-xs font-bold cursor-pointer min-w-0"
                  >
                    <CategoryIcon categoryId={cat.id} fallbackEmoji={cat.icon} className="w-6 h-6" />
                    <span className="truncate">{lang === 'bn' ? cat.name_bn : cat.name_en}</span>
                  </button>
                  <div className="flex items-center gap-1 pr-2">
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                        isCatActive && selectedSubcategory === 'all'
                          ? 'bg-white/20 text-white'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400'
                      }`}
                    >
                      {cat.product_count || 0}
                    </span>
                    {subs.length > 0 && (
                      <button
                        onClick={(e) => toggleExpand(e, cat.id)}
                        className="p-1 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
                      >
                        {isOpen ? (
                          <ChevronDown className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {/* Subcategories */}
                {isOpen && subs.length > 0 && (
                  <div className="ml-4 pl-3 border-l-2 border-zinc-200 dark:border-zinc-800 space-y-1 py-0.5">
                    {subs.map((sub) => {
                      const isSubActive = selectedSubcategory === sub.id;
                      return (
                        <button
                          key={sub.id}
                          onClick={() => {
                            onSelectCategory(cat.id);
                            onSelectSubcategory(sub.id);
                          }}
                          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                            isSubActive
                              ? 'bg-red-600/15 text-red-600 dark:text-red-400 font-bold'
                              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800/50'
                          }`}
                        >
                          <span className="truncate">{lang === 'bn' ? sub.name_bn : sub.name_en}</span>
                          <span className="text-[10px] opacity-75">{sub.product_count || 0}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
