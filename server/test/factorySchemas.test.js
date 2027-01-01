const test = require('node:test')
const assert = require('node:assert/strict')
const schemas = require('../src/router/factorySchemas')

test('provider profile requires a trimmed, bounded slug', () => {
  assert.equal(schemas.providerProfile.safeParse({ slug: ' provider ' }).data.slug, 'provider')
  assert.equal(schemas.providerProfile.safeParse({ slug: ' ' }).success, false)
  assert.equal(schemas.providerProfile.safeParse({ slug: 'x'.repeat(101) }).success, false)
})

test('service validates title, duration, buffer and non-negative price', () => {
  const valid = { title: 'Consultation', duration_min: 30, price_cents: 0 }
  assert.equal(schemas.service.safeParse(valid).success, true)
  assert.equal(schemas.service.safeParse({ ...valid, duration_min: 0 }).success, false)
  assert.equal(schemas.service.safeParse({ ...valid, buffer_min: -1 }).success, false)
  assert.equal(schemas.service.safeParse({ ...valid, price_cents: -1 }).success, false)
})

test('working hours require a weekday and time-shaped values', () => {
  const valid = { weekday: 1, start_time: '09:00', end_time: '17:00' }
  assert.equal(schemas.workingHours.safeParse(valid).success, true)
  assert.equal(schemas.workingHours.safeParse({ ...valid, weekday: 7 }).success, false)
  assert.equal(schemas.workingHours.safeParse({ ...valid, start_time: '9am' }).success, false)
})

test('time off requires ISO datetimes', () => {
  const valid = { start_at: '2027-01-01T09:00:00.000Z', end_at: '2027-01-01T10:00:00.000Z' }
  assert.equal(schemas.timeOff.safeParse(valid).success, true)
  assert.equal(schemas.timeOff.safeParse({ ...valid, start_at: 'tomorrow' }).success, false)
})

test('booking requires a positive service id and ISO start time', () => {
  const valid = { service_id: 1, start_at: '2027-01-01T09:00:00.000Z' }
  assert.equal(schemas.booking.safeParse(valid).success, true)
  assert.equal(schemas.booking.safeParse({ ...valid, service_id: 0 }).success, false)
  assert.equal(schemas.booking.safeParse({ ...valid, start_at: 'invalid' }).success, false)
})

test('booking status accepts only supported lifecycle states', () => {
  for (const status of ['pending', 'confirmed', 'cancelled', 'completed', 'no_show']) {
    assert.equal(schemas.bookingStatus.safeParse({ status }).success, true)
  }
  assert.equal(schemas.bookingStatus.safeParse({ status: 'paid' }).success, false)
})

test('reviews enforce positive booking ids and ratings from one to five', () => {
  const valid = { booking_id: 1, rating: 5 }
  assert.equal(schemas.review.safeParse(valid).success, true)
  assert.equal(schemas.review.safeParse({ ...valid, booking_id: 0 }).success, false)
  assert.equal(schemas.review.safeParse({ ...valid, rating: 6 }).success, false)
  assert.equal(schemas.reviewUpdate.safeParse({ rating: 1 }).success, true)
  assert.equal(schemas.reviewUpdate.safeParse({ rating: 0 }).success, false)
})
