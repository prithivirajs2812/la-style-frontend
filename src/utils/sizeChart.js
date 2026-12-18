// src/utils/sizeChart.js
// Generic clothing chart (body measurements in inches). Replace with your own per-brand data.
// cm values are derived, so only this one table needs editing.
export const SIZE_CHART = [
  { size: 'XS', chest: 34, waist: 28, hips: 35 },
  { size: 'S', chest: 36, waist: 30, hips: 37 },
  { size: 'M', chest: 38, waist: 32, hips: 39 },
  { size: 'L', chest: 40, waist: 34, hips: 41 },
  { size: 'XL', chest: 42, waist: 36, hips: 43 },
  { size: 'XXL', chest: 44, waist: 38, hips: 45 },
];

const LETTER = /^(XXS|XS|S|M|L|XL|XXL|XXXL|2XL|3XL)$/i;
/** The guide only makes sense for letter sizes; shoe/number sizes shouldn't show a clothing chart. */
export const hasLetterSizes = (sizes) => sizes.some((s) => LETTER.test(String(s).trim()));

