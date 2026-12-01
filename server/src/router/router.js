const express = require('express');
const router = express.Router();
const Routes = require('./factoryRoutes');

Routes.forEach((route) => {
    const { route: path, name, method, middlewares, handler } = route;
    if (method.get) {
        router.get(path, ...middlewares, handler);
    }
    if (method.post) {
        router.post(path, ...middlewares, handler);
    }
    if (method.put) {
        router.put(path, ...middlewares, handler);
    }
    if (method.delete) {
        router.delete(path, ...middlewares, handler);
    }
});

module.exports = router;