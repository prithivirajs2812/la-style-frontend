// src/schemas/bannerSchema.js
import { z } from 'zod';
import { LINK_PATTERN } from '../utils/bannerThemes';

const optionalLink = (label) =>
  z
    .string()
    .max(label === 'Image URL' ? 500 : 300, `${label} is too long`)
    .refine((v) => v === '' || LINK_PATTERN.test(v), `${label} must start with / or http(s)://`);

export const bannerSchema = z
  .object({
    title: z.string().trim().min(1, 'Title is required').max(80, 'Title cannot exceed 80 characters'),
    subtitle: z.string().max(200, 'Subtitle cannot exceed 200 characters'),
    badgeText: z.string().max(30, 'Badge text cannot exceed 30 characters'),
    ctaText: z.string().max(30, 'Button text cannot exceed 30 characters'),
    ctaLink: optionalLink('Button link'),
    imageUrl: optionalLink('Image URL'),
    theme: z.string().min(1, 'Pick a theme'),
    effect: z.string().min(1, 'Pick an effect'),
    startsAt: z.string(),
    endsAt: z.string(),
    displayOrder: z.coerce
      .number('Order must be a number')
      .int('Order must be a whole number')
      .min(0, 'Order cannot be negative')
      .max(9999, 'Order cannot exceed 9999'),
  })
  .superRefine((data, ctx) => {
    const hasText = data.ctaText.trim() !== '';
    const hasLink = data.ctaLink.trim() !== '';
    if (hasText !== hasLink) {
      ctx.addIssue({
        code: 'custom',
        path: [hasText ? 'ctaLink' : 'ctaText'],
        message: 'Button text and button link must be filled in together',
      });
    }
    if (data.startsAt && data.endsAt && new Date(data.endsAt) <= new Date(data.startsAt)) {
      ctx.addIssue({ code: 'custom', path: ['endsAt'], message: 'End time must be after the start time' });
    }
  });
