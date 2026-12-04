const Routes = [
    {route: '/provider_profiles', name: 'provider_profiles', method: {get: true, post: true, put: true, delete: true}, middlewares: [], handler: (req, res) => { res.send('Provider Profiles route'); }},
    {route : '/services', name: 'services', method: {get: true, post: true, put: true, delete: true}, middlewares: [], handler: (req, res) => { res.send('Services route'); }},
    {route : '/working_hours', name: 'working_hours', method: {get: true, post: true, put: true, delete: true}, middlewares: [], handler: (req, res) => { res.send('Working Hours route'); }},
    {route : '/time_off', name: 'time_off', method: {get: true, post: true, put: true, delete: true}, middlewares: [], handler: (req, res) => { res.send('Time Off route'); }},
    {route : '/bookings', name: 'bookings', method: {get: true, post: true, put: true, delete: true}, middlewares: [], handler: (req, res) => { res.send('Bookings route'); }},
    {route : '/payments', name: 'payments', method: {get: true, post: true, put: true, delete: true}, middlewares: [], handler: (req, res) => { res.send('Payments route'); }},
    {route : '/notifications', name: 'notifications', method: {get: true, post: true, put: true, delete: true}, middlewares: [], handler: (req, res) => { res.send('Notifications route'); }},
    {route : '/reviews', name: 'reviews', method: {get: true, post: true, put: true, delete: true}, middlewares: [], handler: (req, res) => { res.send('Reviews route'); }},
]

module.exports = Routes;