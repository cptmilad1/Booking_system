const express = require('express');
const router = express.Router();
const Routes = require('./factoryRoutes');



router.get('/health', (req,res)=>{
    res.json({msg: "Server Healthy", data: null})
})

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