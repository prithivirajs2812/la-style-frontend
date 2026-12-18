// src/components/product/VariantSelector.jsx
import { optionValues, isOptionAvailable } from '../../utils/variants';

function OptionGroup({ label, values, selected, isDisabled, onSelect, action }) {
  if (values.length === 0) return null;

  return (
    <div className="mb-5">
      <div className="mb-2 flex items-center justify-between gap-3">
        <p className="text-base font-medium text-gray-700">
          {label}
          {selected && <span className="ml-2 font-normal text-gray-500">{selected}</span>}
        </p>
        {action}
      </div>
      <div className="flex flex-wrap gap-2">
        {values.map((value) => {
          const disabled = isDisabled(value);
          const active = selected === value;
          return (
            <button
              key={value}
              type="button"
              disabled={disabled}
              aria-pressed={active}
              onClick={() => onSelect(active ? '' : value)}
              className={`min-w-12 px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${
                active
                  ? 'border-brand-pink bg-brand-pink text-white'
                  : disabled
                    ? 'border-gray-200 text-gray-300 line-through cursor-not-allowed'
                    : 'border-gray-300 text-gray-700 hover:border-brand-pink'
              }`}
            >
              {value}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Size / colour picker. An option is greyed out when no in-stock variant remains for it,
 * taking the other selected option into account (e.g. "M" is disabled once you pick a
 * colour that isn't made in M).
 */
export default function VariantSelector({ variants, size, color, onSizeChange, onColorChange, onSizeGuide }) {
  const sizes = optionValues(variants, 'size');
  const colors = optionValues(variants, 'color');

  return (
    <div>
      <OptionGroup
        label="Size"
        values={sizes}
        selected={size}
        isDisabled={(value) => !isOptionAvailable(variants, { size: value, color })}
        onSelect={onSizeChange}
        action={
          onSizeGuide && (
            <button
              type="button"
              onClick={onSizeGuide}
              className="text-sm font-semibold text-brand-purple underline underline-offset-4 hover:text-brand-pink"
            >
              Size guide
            </button>
          )
        }
      />
      <OptionGroup
        label="Color"
        values={colors}
        selected={color}
        isDisabled={(value) => !isOptionAvailable(variants, { size, color: value })}
        onSelect={onColorChange}
      />
    </div>
  );
}
