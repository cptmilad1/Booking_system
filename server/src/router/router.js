const express = require('express');
const router = express.Router();
const Routes = require('./factoryRoutes');



router.get('/health', (req,res)=>{
    res.json({msg: "Server Healthy", data: null})
})

Routes.forEach((route) => {
    const { route: path, method, middlewares, handler } = route;
    router[method](path, ...middlewares, handler);
});

module.exports = router;