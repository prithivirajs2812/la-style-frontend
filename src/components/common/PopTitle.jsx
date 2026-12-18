// src/components/common/PopTitle.jsx

/**
 * Page title for pages whose content container already provides the padding.
 * The last word becomes a tilted pink sticker ("Your [Cart]"); a single word is the sticker itself.
 */
export default function PopTitle({ children, className = '', compact = false }) {
  // JSX like `Order #{id}` arrives as an array of pieces; join them without commas.
  const text = Array.isArray(children) ? children.join('') : String(children);
  const words = text.trim().split(/\s+/);
  const last = words.pop();
  const lead = words.join(' ');

  return (
    <div className={className}>
      <h1 className={`font-medium leading-[1.12] text-[#2A0F4A] ${compact ? 'text-2xl md:text-3xl' : 'text-3xl md:text-4xl'}`}>
        {lead && `${lead} `}
        <em className="font-medium italic text-[#9A7420]">{last}</em>
      </h1>
      <span className={`${compact ? 'mt-2' : 'mt-3'} block h-px w-14 bg-[#C9A24A]`} />
    </div>
  );
}
