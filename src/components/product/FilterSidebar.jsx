// src/components/product/FilterSidebar.jsx
import { useState } from 'react';

const RATING_OPTIONS = [4, 3, 2, 1];

function SectionTitle({ children }) {
  return <p className="pop-tag mb-3">{children}</p>;
}

function CategoryButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`flex min-h-9 w-full items-center rounded-md px-3 text-left text-base transition-colors ${
        active ? 'bg-[#2A0F4A] font-semibold text-white' : 'font-semibold text-brand-deep hover:bg-[#F3E8FF]'
      }`}
    >
      {children}
    </button>
  );
}

function Toggle({ label, checked, onChange }) {
  return (
    <label className="flex min-h-9 cursor-pointer items-center gap-3 text-base font-medium text-brand-deep">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-5 w-5 shrink-0 cursor-pointer accent-[#2A0F4A]"
      />
      {label}
    </label>
  );
}

function PriceFilter({ minPrice, maxPrice, priceRange, onChange }) {
  // Draft values so typing doesn't hit the API on every keystroke; applied on blur/Enter.
  // The parent remounts this component (via `key`) when the URL values change.
  const [minDraft, setMinDraft] = useState(minPrice ?? '');
  const [maxDraft, setMaxDraft] = useState(maxPrice ?? '');

  const applyPrice = () => {
    let min = minDraft === '' ? '' : Math.max(0, Number(minDraft));
    let max = maxDraft === '' ? '' : Math.max(0, Number(maxDraft));
    if (min !== '' && max !== '' && min > max) [min, max] = [max, min];
    const nextMin = min === '' ? '' : String(min);
    const nextMax = max === '' ? '' : String(max);
    if (nextMin === (minPrice ?? '') && nextMax === (maxPrice ?? '')) return;
    onChange({ minPrice: nextMin, maxPrice: nextMax });
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter') applyPrice();
  };

  return (
    <section>
      <SectionTitle>PRICE</SectionTitle>
      <div className="flex items-center gap-2">
        <input
          type="number"
          min="0"
          inputMode="numeric"
          placeholder={priceRange ? `₹ ${Math.floor(priceRange.min)}` : '₹ Min'}
          value={minDraft}
          onChange={(e) => setMinDraft(e.target.value)}
          onBlur={applyPrice}
          onKeyDown={onKeyDown}
          aria-label="Minimum price"
          className="pop-input h-10"
        />
        <span className="font-bold text-brand-deep">–</span>
        <input
          type="number"
          min="0"
          inputMode="numeric"
          placeholder={priceRange ? `₹ ${Math.ceil(priceRange.max)}` : '₹ Max'}
          value={maxDraft}
          onChange={(e) => setMaxDraft(e.target.value)}
          onBlur={applyPrice}
          onKeyDown={onKeyDown}
          aria-label="Maximum price"
          className="pop-input h-10"
        />
      </div>
    </section>
  );
}

/**
 * Purely controlled by `filters` (which mirrors the URL).
 */
export default function FilterSidebar({
  categories,
  filters,
  priceRange,
  onChange,
  onClear,
  hasActiveFilters,
  showCategories = true,
}) {
  return (
    <aside className="pop-card w-full shrink-0 space-y-6 p-5 md:w-60 lg:w-64">
      {hasActiveFilters && (
        <button onClick={onClear} className="text-sm font-semibold text-[#8B6B2E] underline underline-offset-4 hover:text-[#2A0F4A]">
          Clear all filters
        </button>
      )}

      {showCategories && (
        <section>
          <SectionTitle>CATEGORY</SectionTitle>
          <ul className="space-y-1">
            <li>
              <CategoryButton active={!filters.categoryId} onClick={() => onChange({ categoryId: '' })}>
                All Products
              </CategoryButton>
            </li>
            {categories.map((cat) => (
              <li key={cat.id}>
                <CategoryButton
                  active={filters.categoryId === String(cat.id)}
                  onClick={() => onChange({ categoryId: String(cat.id) })}
                >
                  {cat.name}
                </CategoryButton>
              </li>
            ))}
          </ul>
        </section>
      )}

      <PriceFilter
        key={`${filters.minPrice}-${filters.maxPrice}`}
        minPrice={filters.minPrice}
        maxPrice={filters.maxPrice}
        priceRange={priceRange}
        onChange={onChange}
      />

      <section>
        <SectionTitle>RATING</SectionTitle>
        <div className="flex flex-wrap gap-2">
          {RATING_OPTIONS.map((stars) => {
            const active = filters.minRating === String(stars);
            return (
              <button
                key={stars}
                onClick={() => onChange({ minRating: active ? '' : String(stars) })}
                aria-pressed={active}
                className={`min-h-9 rounded-lg border border-[#D9CFE6] px-3 text-sm font-semibold transition-colors ${
                  active ? 'border-[#2A0F4A] bg-[#2A0F4A] text-white' : 'bg-white text-[#2A0F4A] hover:bg-[#F6F2FB]'
                }`}
              >
                {stars}★ &amp; up
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <SectionTitle>AVAILABILITY</SectionTitle>
        <Toggle
          label="In stock only"
          checked={filters.inStock === 'true'}
          onChange={(v) => onChange({ inStock: v ? 'true' : '' })}
        />
        <Toggle
          label="On sale"
          checked={filters.onSale === 'true'}
          onChange={(v) => onChange({ onSale: v ? 'true' : '' })}
        />
      </section>
    </aside>
  );
}
