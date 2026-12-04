const authentication = require('../middlewares/authenticate')
const authorize = require('../auth/middlewares/authorize')
const ownerShip = require('../middlewares/ownerShip')
const { validate } = require('../auth/middlewares/validator')
const schemas = require('./factorySchemas')
const handlers = require('../controllers/factoryController')

const provider = [authentication, authorize('provider')]
const profileOwner = [authentication, authorize('admin', 'provider'), ownerShip]
const bookingAccess = [authentication, authorize('admin', 'provider', 'customer')]
const reviewEditor = [authentication, authorize('admin', 'customer')]

const Routes = [
  { route: '/provider_profiles', method: 'get', middlewares: [], handler: handlers.getProviderProfiles },
  { route: '/provider_profiles/:id', method: 'get', middlewares: [], handler: handlers.getProviderProfile },
  { route: '/provider_profiles', method: 'post', middlewares: [...provider, validate(schemas.providerProfile)], handler: handlers.createProviderProfile },
  { route: '/provider_profiles/:id', method: 'put', middlewares: [...profileOwner, validate(schemas.providerProfile)], handler: handlers.updateProviderProfile },
  { route: '/provider_profiles/:id', method: 'delete', middlewares: profileOwner, handler: handlers.deleteProviderProfile },

  { route: '/services', method: 'get', middlewares: [], handler: handlers.getServices },
  { route: '/services/:id', method: 'get', middlewares: [], handler: handlers.getService },
  { route: '/services', method: 'post', middlewares: [...provider, validate(schemas.service)], handler: handlers.createService },
  { route: '/services/:id', method: 'put', middlewares: [...provider, validate(schemas.service)], handler: handlers.updateService },
  { route: '/services/:id', method: 'delete', middlewares: provider, handler: handlers.deleteService },

  { route: '/working_hours/:providerId', method: 'get', middlewares: [], handler: handlers.getWorkingHours },
  { route: '/working_hours', method: 'post', middlewares: [...provider, validate(schemas.workingHours)], handler: handlers.createWorkingHours },
  { route: '/working_hours/:id', method: 'put', middlewares: [...provider, validate(schemas.workingHours)], handler: handlers.updateWorkingHours },
  { route: '/working_hours/:id', method: 'delete', middlewares: provider, handler: handlers.deleteWorkingHours },

  { route: '/time_off', method: 'get', middlewares: [authentication, authorize('admin', 'provider')], handler: handlers.getTimeOff },
  { route: '/time_off', method: 'post', middlewares: [...provider, validate(schemas.timeOff)], handler: handlers.createTimeOff },
  { route: '/time_off/:id', method: 'put', middlewares: [...provider, validate(schemas.timeOff)], handler: handlers.updateTimeOff },
  { route: '/time_off/:id', method: 'delete', middlewares: provider, handler: handlers.deleteTimeOff },

  { route: '/bookings', method: 'get', middlewares: bookingAccess, handler: handlers.getBookings },
  { route: '/bookings/:id', method: 'get', middlewares: bookingAccess, handler: handlers.getBooking },
  { route: '/bookings', method: 'post', middlewares: [authentication, authorize('customer'), validate(schemas.booking)], handler: handlers.createBooking },
  { route: '/bookings/:id', method: 'put', middlewares: [...bookingAccess, validate(schemas.bookingStatus)], handler: handlers.updateBooking },
  { route: '/bookings/:id', method: 'delete', middlewares: bookingAccess, handler: handlers.deleteBooking },

  { route: '/payments', method: 'get', middlewares: bookingAccess, handler: handlers.getPayments },
  { route: '/payments/:id', method: 'get', middlewares: bookingAccess, handler: handlers.getPayment },

  { route: '/notifications', method: 'get', middlewares: bookingAccess, handler: handlers.getNotifications },
  { route: '/notifications/:id', method: 'get', middlewares: bookingAccess, handler: handlers.getNotification },

  { route: '/reviews', method: 'get', middlewares: [], handler: handlers.getReviews },
  { route: '/reviews/:id', method: 'get', middlewares: [], handler: handlers.getReview },
  { route: '/reviews', method: 'post', middlewares: [authentication, authorize('customer'), validate(schemas.review)], handler: handlers.createReview },
  { route: '/reviews/:id', method: 'put', middlewares: [...reviewEditor, validate(schemas.reviewUpdate)], handler: handlers.updateReview },
  { route: '/reviews/:id', method: 'delete', middlewares: reviewEditor, handler: handlers.deleteReview },
]

module.exports = Routes;