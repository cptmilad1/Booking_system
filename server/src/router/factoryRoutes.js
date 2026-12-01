const Routes = [
    {route: '/users', name: 'users', method: {get: true, post: true, put: true, delete: true}, middlewares: [], handler: (req, res) => { res.send('Users route'); }},
]

module.exports = Routes;