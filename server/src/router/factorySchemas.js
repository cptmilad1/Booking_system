const { z } = require('zod')

const optionalText = (max) => z.string().max(max).nullable().optional()

module.exports = {
  providerProfile: z.object({
    slug: z.string().trim().min(1).max(100),
    bio: optionalText(2000),
    timezone: z.string().trim().min(1).max(100).optional(),
  }),
  service: z.object({
    title: z.string().trim().min(1).max(200),
    description: optionalText(2000),
    duration_min: z.number().int().min(1).max(1440),
    buffer_min: z.number().int().min(0).max(1440).optional(),
    price_cents: z.number().int().min(0).max(2147483647),
    currency: z.string().trim().regex(/^[A-Za-z]{3}$/).optional(),
    is_active: z.boolean().optional(),
  }),
  workingHours: z.object({
    weekday: z.number().int().min(0).max(6),
    start_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
    end_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
  }),
  timeOff: z.object({
    start_at: z.iso.datetime(),
    end_at: z.iso.datetime(),
    reason: optionalText(2000),
  }),
  booking: z.object({
    service_id: z.number().int().positive(),
    start_at: z.iso.datetime(),
    notes: optionalText(2000),
  }),
  bookingStatus: z.object({
    status: z.enum(['pending', 'confirmed', 'cancelled', 'completed', 'no_show']),
  }),
  review: z.object({
    booking_id: z.number().int().positive(),
    rating: z.number().int().min(1).max(5),
    comment: optionalText(2000),
  }),
  reviewUpdate: z.object({
    rating: z.number().int().min(1).max(5),
    comment: optionalText(2000),
  }),
}
