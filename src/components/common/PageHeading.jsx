// src/components/common/PageHeading.jsx

/**
 * The big white heading that sits on the violet part of a .page-pop page.
 * `highlight` is rendered as a tilted pink sticker after the title, e.g. "Shop [everything]".
 */
export default function PageHeading({ eyebrow, title, highlight, subtitle, width = 'max-w-7xl', children }) {
  return (
    <div className={`${width} mx-auto px-6 pt-8 pb-6 md:pt-9 md:pb-7`}>
      {eyebrow && <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-[#9A7420]">{eyebrow}</p>}
      <h1 className="text-4xl font-medium leading-[1.1] text-[#2A0F4A] md:text-5xl">
        {title}
        {highlight && (
          <>
            {' '}
            <em className="font-medium italic text-[#9A7420]">{highlight}</em>
          </>
        )}
      </h1>
      <span className="mt-4 block h-px w-16 bg-[#C9A24A]" />
      {subtitle && <p className="mt-3 max-w-2xl text-base text-[#4B3A66]">{subtitle}</p>}
      {children}
    </div>
  );
}
