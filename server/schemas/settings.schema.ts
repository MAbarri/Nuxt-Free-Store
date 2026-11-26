import { z } from 'zod'

const heroSchema = z.object({
  title: z.string().trim().min(1),
  subtitle: z.string().trim().min(1),
  imageUrl: z.string().trim().min(1).nullable(),
  mobileImageUrl: z.string().trim().min(1).nullable().optional(),
  ctaLabel: z.string().trim().min(1),
  ctaHref: z.string().trim().min(1),
})

const promoSchema = z.object({
  title: z.string().trim().min(1),
  subtitle: z.string().trim().min(1),
})

const trustBadgeSchema = z.object({
  icon: z.string().trim().max(8).optional(),
  label: z.string().trim().min(1),
})

const socialLinksSchema = z.object({
  instagram: z.string().trim().url().max(300).nullable().optional(),
  facebook: z.string().trim().url().max(300).nullable().optional(),
  tiktok: z.string().trim().url().max(300).nullable().optional(),
})

const analyticsSchema = z.object({
  gaMeasurementId: z.string().trim().min(1).max(40).nullable().optional(),
  gtmContainerId: z.string().trim().min(1).max(40).nullable().optional(),
  clarityProjectId: z.string().trim().min(1).max(40).nullable().optional(),
  fbPixelId: z.string().trim().min(1).max(40).nullable().optional(),
  fbConversionsApiEnabled: z.boolean().optional(),
})

export const settingsUpdateSchema = z.object({
  storeName: z.string().trim().min(1).optional(),
  tagline: z.string().trim().min(1).optional(),
  logoUrl: z.string().trim().min(1).nullable().optional(),
  faviconUrl: z.string().trim().min(1).nullable().optional(),
  accentColor: z.string().trim().regex(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i, 'Must be a hex color like #bb6540').optional(),
  defaultShippingFee: z.number().int().nonnegative().optional(),
  defaultFreeShippingThreshold: z.number().int().nonnegative().nullable().optional(),
  hero: heroSchema.optional(),
  promo: promoSchema.optional(),
  trustBadges: z.array(trustBadgeSchema).max(6).optional(),
  announcementBar: z.string().trim().max(200).nullable().optional(),
  analytics: analyticsSchema.optional(),
  socialLinks: socialLinksSchema.optional(),
})
