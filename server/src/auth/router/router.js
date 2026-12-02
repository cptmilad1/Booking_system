const express = require('express');
const { validate } = require('../schema/loginSchema');
const signupSchema = require('../schema/signupSchema');
const loginSchema = require('../schema/loginSchema');
const { signUp, login, verifyCode, logout, refreshToken } = require('../controllers/userController');
const authentication = require('../../middlewares/authenticate');
const router = express.Router();

router.get('/', (req, res) => {
  res.send('Auth route');
});

router.post('/signup', validate(signupSchema), signUp);
router.post('/login', validate(loginSchema), login);
router.post('/verify', verifyCode);
router.get('/refresh-token', authentication, refreshToken);
router.get('/logout', authentication, logout);

module.exports = router;