const AppError = require('../handlers/appError')
const Report = require('../handlers/reporter')
const pool = require('../db/base/pool')

function requireInteger(value, name) {
  const parsed = Number(value)
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    throw new AppError(400, `${name} must be a positive integer.`)
  }
  return parsed
}

function requireString(value, name, maxLength = 500) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > maxLength) {
    throw new AppError(400, `${name} is invalid.`)
  }
  return value.trim()
}

function requireTimezone(value) {
  const timezone = requireString(value, 'timezone', 100)
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: timezone })
  } catch (error) {
    if (error instanceof RangeError) throw new AppError(400, 'timezone must be a valid time zone.')
    throw error
  }
  return timezone
}

function optionalString(value, name, maxLength = 2000) {
  if (value === undefined || value === null || value === '') return null
  if (typeof value !== 'string' || value.length > maxLength) {
    throw new AppError(400, `${name} is invalid.`)
  }
  return value.trim()
}

function requireDate(value, name) {
  if (typeof value !== 'string' || Number.isNaN(Date.parse(value))) {
    throw new AppError(400, `${name} must be a valid date.`)
  }
  return new Date(value)
}

function requireRange(start, end) {
  const startDate = requireDate(start, 'start_at')
  const endDate = requireDate(end, 'end_at')
  if (endDate <= startDate) throw new AppError(400, 'end_at must be after start_at.')
  return [startDate.toISOString(), endDate.toISOString()]
}

function send(res, status, message, data) {
  return Report(status, message, data, res)
}

function emitBookingUpdate(req, event, booking) {
  const io = req.app.get('io')
  if (!io || !booking) return
  const userIds = new Set([booking.customer_id, booking.provider_id])
  userIds.forEach((userId) => io.to(`user:${userId}`).emit(event, booking))
}

function notFound(message) {
  throw new AppError(404, message)
}

function routeId(req) {
  return requireInteger(req.params.id, 'id')
}

function userScope(user, alias = 'b') {
  if (user.role === 'admin') return { sql: '', values: [] }
  if (user.role === 'provider') return { sql: ` AND ${alias}.provider_id = $1`, values: [user.userId] }
  return { sql: ` AND ${alias}.customer_id = $1`, values: [user.userId] }
}

async function getProviderProfiles(req, res) {
  const result = await pool.query(
    `SELECT user_id, slug, bio, timezone, created_at
     FROM provider_profiles ORDER BY created_at DESC LIMIT 100`,
  )
  return send(res, 200, 'Provider profiles fetched successfully.', result.rows)
}

async function getProviderProfile(req, res) {
  const id = requireInteger(req.params.id, 'id')
  const result = await pool.query(
    `SELECT user_id, slug, bio, timezone, created_at
     FROM provider_profiles WHERE user_id = $1`,
    [id],
  )
  if (!result.rowCount) notFound('Provider profile not found.')
  return send(res, 200, 'Provider profile fetched successfully.', result.rows[0])
}

async function createProviderProfile(req, res) {
  const slug = requireString(req.body.slug, 'slug', 100)
  const bio = optionalString(req.body.bio, 'bio')
  const timezone = req.body.timezone === undefined ? 'UTC' : requireTimezone(req.body.timezone)
  const result = await pool.query(
    `INSERT INTO provider_profiles (user_id, slug, bio, timezone)
     VALUES ($1, $2, $3, $4)
     RETURNING user_id, slug, bio, timezone, created_at`,
    [req.user.userId, slug, bio, timezone],
  )
  return send(res, 201, 'Provider profile created successfully.', result.rows[0])
}

async function updateProviderProfile(req, res) {
  const userId = requireInteger(req.params.id, 'id')
  const slug = requireString(req.body.slug, 'slug', 100)
  const bio = optionalString(req.body.bio, 'bio')
  const timezone = req.body.timezone === undefined ? null : requireTimezone(req.body.timezone)
  const result = await pool.query(
    `UPDATE provider_profiles
     SET slug = $1, bio = $2, timezone = COALESCE($3, timezone)
     WHERE user_id = $4
     RETURNING user_id, slug, bio, timezone, created_at`,
    [slug, bio, timezone, userId],
  )
  if (!result.rowCount) notFound('Provider profile not found.')
  return send(res, 200, 'Provider profile updated successfully.', result.rows[0])
}

async function deleteProviderProfile(req, res) {
  const userId = requireInteger(req.params.id, 'id')
  const result = await pool.query(
    `DELETE FROM provider_profiles WHERE user_id = $1 RETURNING user_id`,
    [userId],
  )
  if (!result.rowCount) notFound('Provider profile not found.')
  return send(res, 200, 'Provider profile deleted successfully.', result.rows[0])
}

async function getServices(req, res) {
  const result = await pool.query(
    `SELECT id, provider_id, title, description, duration_min, buffer_min,
            price_cents, currency, created_at
     FROM services WHERE is_active = true ORDER BY created_at DESC LIMIT 100`,
  )
  return send(res, 200, 'Services fetched successfully.', result.rows)
}

async function getService(req, res) {
  const id = routeId(req)
  const result = await pool.query(
    `SELECT id, provider_id, title, description, duration_min, buffer_min,
            price_cents, currency, created_at
     FROM services WHERE id = $1 AND is_active = true`,
    [id],
  )
  if (!result.rowCount) notFound('Service not found.')
  return send(res, 200, 'Service fetched successfully.', result.rows[0])
}

function serviceValues(body) {
  const title = requireString(body.title, 'title', 200)
  const description = optionalString(body.description, 'description')
  const duration = requireInteger(body.duration_min, 'duration_min')
  const buffer = body.buffer_min === undefined ? 0 : Number(body.buffer_min)
  const price = Number(body.price_cents)
  const currency = body.currency === undefined ? 'EUR' : requireString(body.currency, 'currency', 3).toUpperCase()
  if (!Number.isSafeInteger(buffer) || buffer < 0) throw new AppError(400, 'buffer_min is invalid.')
  if (!Number.isSafeInteger(price) || price < 0) throw new AppError(400, 'price_cents is invalid.')
  if (!/^[A-Z]{3}$/.test(currency)) throw new AppError(400, 'currency must be a three-letter code.')
  return [title, description, duration, buffer, price, currency]
}

async function createService(req, res) {
  const values = serviceValues(req.body)
  const result = await pool.query(
    `INSERT INTO services
       (provider_id, title, description, duration_min, buffer_min, price_cents, currency)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, provider_id, title, description, duration_min, buffer_min,
               price_cents, currency, is_active, created_at`,
    [req.user.userId, ...values],
  )
  return send(res, 201, 'Service created successfully.', result.rows[0])
}

async function updateService(req, res) {
  const id = routeId(req)
  const values = serviceValues(req.body)
  const isActive = req.body.is_active === undefined ? null : req.body.is_active
  if (isActive !== null && typeof isActive !== 'boolean') throw new AppError(400, 'is_active must be a boolean.')
  const result = await pool.query(
    `UPDATE services
     SET title = $1, description = $2, duration_min = $3, buffer_min = $4,
         price_cents = $5, currency = $6, is_active = COALESCE($7, is_active)
     WHERE id = $8 AND provider_id = $9
     RETURNING id, provider_id, title, description, duration_min, buffer_min,
               price_cents, currency, is_active, created_at`,
    [...values, isActive, id, req.user.userId],
  )
  if (!result.rowCount) notFound('Service not found.')
  return send(res, 200, 'Service updated successfully.', result.rows[0])
}

async function deleteService(req, res) {
  const id = routeId(req)
  const result = await pool.query(
    `UPDATE services SET is_active = false
     WHERE id = $1 AND provider_id = $2 AND is_active = true
     RETURNING id, is_active`,
    [id, req.user.userId],
  )
  if (!result.rowCount) notFound('Service not found.')
  return send(res, 200, 'Service deactivated successfully.', result.rows[0])
}

async function getWorkingHours(req, res) {
  const providerId = requireInteger(req.params.providerId, 'providerId')
  const result = await pool.query(
    `SELECT id, provider_id, weekday, start_time, end_time
     FROM working_hours WHERE provider_id = $1 ORDER BY weekday, start_time`,
    [providerId],
  )
  return send(res, 200, 'Working hours fetched successfully.', result.rows)
}

function workingHoursValues(body) {
  const weekday = Number(body.weekday)
  const start = requireString(body.start_time, 'start_time', 8)
  const end = requireString(body.end_time, 'end_time', 8)
  if (!Number.isInteger(weekday) || weekday < 0 || weekday > 6) {
    throw new AppError(400, 'weekday must be between 0 and 6.')
  }
  const validTime = (time) => {
    if (!/^\d{2}:\d{2}(:\d{2})?$/.test(time)) return false
    const [hours, minutes, seconds = '00'] = time.split(':').map(Number)
    return hours < 24 && minutes < 60 && seconds < 60
  }
  if (!validTime(start) || !validTime(end) || start >= end) {
    throw new AppError(400, 'Working hours must have valid times with start_time before end_time.')
  }
  return [weekday, start, end]
}

async function createWorkingHours(req, res) {
  const values = workingHoursValues(req.body)
  const result = await pool.query(
    `INSERT INTO working_hours (provider_id, weekday, start_time, end_time)
     VALUES ($1, $2, $3, $4)
     RETURNING id, provider_id, weekday, start_time, end_time`,
    [req.user.userId, ...values],
  )
  return send(res, 201, 'Working hours created successfully.', result.rows[0])
}

async function updateWorkingHours(req, res) {
  const id = routeId(req)
  const values = workingHoursValues(req.body)
  const result = await pool.query(
    `UPDATE working_hours
     SET weekday = $1, start_time = $2, end_time = $3
     WHERE id = $4 AND provider_id = $5
     RETURNING id, provider_id, weekday, start_time, end_time`,
    [...values, id, req.user.userId],
  )
  if (!result.rowCount) notFound('Working hours not found.')
  return send(res, 200, 'Working hours updated successfully.', result.rows[0])
}

async function deleteWorkingHours(req, res) {
  const id = routeId(req)
  const result = await pool.query(
    `DELETE FROM working_hours WHERE id = $1 AND provider_id = $2 RETURNING id`,
    [id, req.user.userId],
  )
  if (!result.rowCount) notFound('Working hours not found.')
  return send(res, 200, 'Working hours deleted successfully.', result.rows[0])
}

async function getTimeOff(req, res) {
  const result = req.user.role === 'admin'
    ? await pool.query(`SELECT id, provider_id, during, reason FROM time_off ORDER BY lower(during) LIMIT 100`)
    : await pool.query(
      `SELECT id, provider_id, during, reason FROM time_off
       WHERE provider_id = $1 ORDER BY lower(during) LIMIT 100`,
      [req.user.userId],
    )
  return send(res, 200, 'Time off fetched successfully.', result.rows)
}

async function createTimeOff(req, res) {
  const [start, end] = requireRange(req.body.start_at, req.body.end_at)
  const reason = optionalString(req.body.reason, 'reason')
  const result = await pool.query(
    `INSERT INTO time_off (provider_id, during, reason)
     VALUES ($1, tstzrange($2, $3, '[)'), $4)
     RETURNING id, provider_id, during, reason`,
    [req.user.userId, start, end, reason],
  )
  return send(res, 201, 'Time off created successfully.', result.rows[0])
}

async function updateTimeOff(req, res) {
  const id = routeId(req)
  const [start, end] = requireRange(req.body.start_at, req.body.end_at)
  const reason = optionalString(req.body.reason, 'reason')
  const result = await pool.query(
    `UPDATE time_off
     SET during = tstzrange($1, $2, '[)'), reason = $3
     WHERE id = $4 AND provider_id = $5
     RETURNING id, provider_id, during, reason`,
    [start, end, reason, id, req.user.userId],
  )
  if (!result.rowCount) notFound('Time off entry not found.')
  return send(res, 200, 'Time off updated successfully.', result.rows[0])
}

async function deleteTimeOff(req, res) {
  const id = routeId(req)
  const result = await pool.query(
    `DELETE FROM time_off WHERE id = $1 AND provider_id = $2 RETURNING id`,
    [id, req.user.userId],
  )
  if (!result.rowCount) notFound('Time off entry not found.')
  return send(res, 200, 'Time off deleted successfully.', result.rows[0])
}

async function getBookings(req, res) {
  const scope = userScope(req.user)
  const result = await pool.query(
    `SELECT b.id, b.service_id, b.provider_id, b.customer_id, b.during, b.status,
            b.price_cents, b.currency, b.notes, b.created_at, b.cancelled_at,
            s.title AS service_title
     FROM bookings b JOIN services s ON s.id = b.service_id
     WHERE true${scope.sql} ORDER BY b.created_at DESC LIMIT 100`,
    scope.values,
  )
  return send(res, 200, 'Bookings fetched successfully.', result.rows)
}

async function getBooking(req, res) {
  const id = routeId(req)
  const scope = userScope(req.user)
  const values = req.user.role === 'admin' ? [id] : [id, req.user.userId]
  const result = await pool.query(
    `SELECT b.id, b.service_id, b.provider_id, b.customer_id, b.during, b.status,
            b.price_cents, b.currency, b.notes, b.created_at, b.cancelled_at,
            s.title AS service_title
     FROM bookings b JOIN services s ON s.id = b.service_id
     WHERE b.id = $1${scope.sql.replace('$1', '$2')}`,
    values,
  )
  if (!result.rowCount) notFound('Booking not found.')
  return send(res, 200, 'Booking fetched successfully.', result.rows[0])
}

async function createBooking(req, res) {
  const serviceId = requireInteger(req.body.service_id, 'service_id')
  const startDate = requireDate(req.body.start_at, 'start_at')
  if (startDate <= new Date()) throw new AppError(400, 'start_at must be in the future.')
  const start = startDate.toISOString()
  const notes = optionalString(req.body.notes, 'notes')
  try {
    const result = await pool.query(
      `INSERT INTO bookings
         (service_id, provider_id, customer_id, during, price_cents, currency, notes)
       SELECT s.id, s.provider_id, $2,
              tstzrange($3::timestamptz,
                $3::timestamptz + make_interval(mins => s.duration_min + s.buffer_min), '[)'),
              s.price_cents, s.currency, $4
       FROM services s
       JOIN provider_profiles pp ON pp.user_id = s.provider_id
       WHERE s.id = $1 AND s.is_active = true
         AND EXISTS (
           SELECT 1 FROM working_hours wh
           WHERE wh.provider_id = s.provider_id
             AND wh.weekday = EXTRACT(DOW FROM ($3::timestamptz AT TIME ZONE pp.timezone))::int
             AND ($3::timestamptz AT TIME ZONE pp.timezone)::time >= wh.start_time
             AND (($3::timestamptz + make_interval(mins => s.duration_min + s.buffer_min))
                  AT TIME ZONE pp.timezone)::time <= wh.end_time
         )
         AND NOT EXISTS (
           SELECT 1 FROM time_off t
           WHERE t.provider_id = s.provider_id
             AND t.during && tstzrange(
               $3::timestamptz,
               $3::timestamptz + make_interval(mins => s.duration_min + s.buffer_min),
               '[)'
             )
         )
       RETURNING id, service_id, provider_id, customer_id, during, status,
                 price_cents, currency, notes, created_at`,
      [serviceId, req.user.userId, start, notes],
    )
    if (!result.rowCount) throw new AppError(409, 'Service is not available at this time.')
    emitBookingUpdate(req, 'booking:created', result.rows[0])
    return send(res, 201, 'Booking created successfully.', result.rows[0])
  } catch (error) {
    if (error.code === '23P01') throw new AppError(409, 'This time is no longer available.')
    throw error
  }
}

async function updateBooking(req, res) {
  const id = routeId(req)
  const status = requireString(req.body.status, 'status', 20)
  const allowed = req.user.role === 'customer'
    ? ['cancelled']
    : req.user.role === 'provider'
      ? ['confirmed', 'completed', 'cancelled', 'no_show']
      : ['pending', 'confirmed', 'cancelled', 'completed', 'no_show']
  if (!allowed.includes(status)) throw new AppError(400, 'Invalid booking status for your role.')

  const scope = userScope(req.user)
  const values = [status, id]
  let whereScope = ''
  if (req.user.role !== 'admin') {
    values.push(req.user.userId)
    whereScope = scope.sql.replace('$1', '$3')
  }
  const result = await pool.query(
    `UPDATE bookings b SET status = $1,
       cancelled_at = CASE WHEN $1 = 'cancelled' THEN now() ELSE NULL END
     WHERE b.id = $2${whereScope} AND b.status IN ('pending', 'confirmed')
     RETURNING b.id, b.service_id, b.provider_id, b.customer_id, b.during,
               b.status, b.price_cents, b.currency, b.notes, b.cancelled_at`,
    values,
  )
  if (!result.rowCount) notFound('Booking not found or cannot be changed.')
  emitBookingUpdate(req, 'booking:updated', result.rows[0])
  return send(res, 200, 'Booking updated successfully.', result.rows[0])
}

async function deleteBooking(req, res) {
  req.body = { status: 'cancelled' }
  return updateBooking(req, res)
}

async function getPayments(req, res) {
  const scope = userScope(req.user)
  const result = await pool.query(
    `SELECT p.id, p.booking_id, p.amount_cents, p.currency, p.status,
            p.created_at
     FROM payments p JOIN bookings b ON b.id = p.booking_id
     WHERE true${scope.sql} ORDER BY p.created_at DESC LIMIT 100`,
    scope.values,
  )
  return send(res, 200, 'Payments fetched successfully.', result.rows)
}

async function getPayment(req, res) {
  const id = routeId(req)
  const scope = userScope(req.user, 'b')
  const values = req.user.role === 'admin' ? [id] : [id, req.user.userId]
  const filter = req.user.role === 'admin' ? '' : scope.sql.replace('$1', '$2')
  const result = await pool.query(
    `SELECT p.id, p.booking_id, p.amount_cents, p.currency, p.status, p.created_at
     FROM payments p JOIN bookings b ON b.id = p.booking_id
     WHERE p.id = $1${filter}`,
    values,
  )
  if (!result.rowCount) notFound('Payment not found.')
  return send(res, 200, 'Payment fetched successfully.', result.rows[0])
}

async function getNotifications(req, res) {
  const result = req.user.role === 'admin'
    ? await pool.query(
      `SELECT id, booking_id, channel, kind, send_at, sent_at
      FROM notifications ORDER BY send_at DESC LIMIT 100`,
    )
    : await pool.query(
      `SELECT n.id, n.booking_id, n.channel, n.kind, n.send_at, n.sent_at
       FROM notifications n JOIN bookings b ON b.id = n.booking_id
       WHERE b.customer_id = $1 OR b.provider_id = $1 ORDER BY n.send_at DESC LIMIT 100`,
      [req.user.userId],
    )
  return send(res, 200, 'Notifications fetched successfully.', result.rows)
}

async function getNotification(req, res) {
  const id = routeId(req)
  const values = req.user.role === 'admin' ? [id] : [id, req.user.userId]
  const scope = req.user.role === 'admin'
    ? ''
    : ' AND (b.customer_id = $2 OR b.provider_id = $2)'
  const result = await pool.query(
    `SELECT n.id, n.booking_id, n.channel, n.kind, n.send_at, n.sent_at
     FROM notifications n JOIN bookings b ON b.id = n.booking_id
     WHERE n.id = $1${scope}`,
    values,
  )
  if (!result.rowCount) notFound('Notification not found.')
  return send(res, 200, 'Notification fetched successfully.', result.rows[0])
}

async function getReviews(req, res) {
  const result = await pool.query(
    `SELECT r.id, r.booking_id, r.rating, r.comment, r.created_at,
            b.service_id, b.provider_id
     FROM reviews r JOIN bookings b ON b.id = r.booking_id
     ORDER BY r.created_at DESC LIMIT 100`,
  )
  return send(res, 200, 'Reviews fetched successfully.', result.rows)
}

async function getReview(req, res) {
  const id = routeId(req)
  const result = await pool.query(
    `SELECT r.id, r.booking_id, r.rating, r.comment, r.created_at,
            b.service_id, b.provider_id
     FROM reviews r JOIN bookings b ON b.id = r.booking_id WHERE r.id = $1`,
    [id],
  )
  if (!result.rowCount) notFound('Review not found.')
  return send(res, 200, 'Review fetched successfully.', result.rows[0])
}

function reviewValues(body) {
  const rating = Number(body.rating)
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new AppError(400, 'rating must be an integer between 1 and 5.')
  }
  return [rating, optionalString(body.comment, 'comment')]
}

async function createReview(req, res) {
  const bookingId = requireInteger(req.body.booking_id, 'booking_id')
  const [rating, comment] = reviewValues(req.body)
  try {
    const result = await pool.query(
      `INSERT INTO reviews (booking_id, rating, comment)
       SELECT id, $2, $3 FROM bookings
       WHERE id = $1 AND customer_id = $4 AND status = 'completed'
       RETURNING id, booking_id, rating, comment, created_at`,
      [bookingId, rating, comment, req.user.userId],
    )
    if (!result.rowCount) notFound('Completed booking not found.')
    return send(res, 201, 'Review created successfully.', result.rows[0])
  } catch (error) {
    if (error.code === '23505') throw new AppError(409, 'This booking already has a review.')
    throw error
  }
}

async function updateReview(req, res) {
  const id = routeId(req)
  const [rating, comment] = reviewValues(req.body)
  const isAdmin = req.user.role === 'admin'
  const values = isAdmin ? [rating, comment, id] : [rating, comment, id, req.user.userId]
  const ownerFilter = isAdmin ? '' : ' AND b.customer_id = $4'
  const result = await pool.query(
    `UPDATE reviews r SET rating = $1, comment = $2
     FROM bookings b
     WHERE r.id = $3 AND b.id = r.booking_id AND b.status = 'completed'${ownerFilter}
     RETURNING r.id, r.booking_id, r.rating, r.comment, r.created_at`,
    values,
  )
  if (!result.rowCount) notFound('Review not found.')
  return send(res, 200, 'Review updated successfully.', result.rows[0])
}

async function deleteReview(req, res) {
  const id = routeId(req)
  const values = req.user.role === 'admin' ? [id] : [id, req.user.userId]
  const ownerFilter = req.user.role === 'admin' ? '' : ' AND b.customer_id = $2'
  const result = await pool.query(
    `DELETE FROM reviews r USING bookings b
     WHERE r.id = $1 AND b.id = r.booking_id${ownerFilter}
     RETURNING r.id`,
    values,
  )
  if (!result.rowCount) notFound('Review not found.')
  return send(res, 200, 'Review deleted successfully.', result.rows[0])
}

module.exports = {
  getProviderProfiles, getProviderProfile, createProviderProfile, updateProviderProfile, deleteProviderProfile,
  getServices, getService, createService, updateService, deleteService,
  getWorkingHours, createWorkingHours, updateWorkingHours, deleteWorkingHours,
  getTimeOff, createTimeOff, updateTimeOff, deleteTimeOff,
  getBookings, getBooking, createBooking, updateBooking, deleteBooking,
  getPayments, getPayment, getNotifications, getNotification,
  getReviews, getReview, createReview, updateReview, deleteReview,
}
