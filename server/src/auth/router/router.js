const express = require('express');
const { validate } = require('../middlewares/validator');
const signupSchema = require('../schema/signupSchema');
const loginSchema = require('../schema/loginSchema');
const { signUp, login, verifyCode, logout, refreshToken, getAllUsers, getUserById, updateUser, deleteUser } = require('../controllers/userController');
const authentication = require('../../middlewares/authenticate');
const authorize = require('../middlewares/authorize');
const ownerShip = require('../../middlewares/ownerShip');
const router = express.Router();

router.get('/', (req, res) => {
  res.send('Auth route');
});

router.post('/signup', validate(signupSchema), signUp);
router.post('/login', validate(loginSchema), login);
router.post('/verify', verifyCode);
router.get('/refresh-token', authentication, refreshToken);
router.get('/get-users', authentication,  authorize('admin'), getAllUsers);
router.get('/get-user/:id', authentication, ownerShip, getUserById);
router.put('/update-user/:id', authentication, ownerShip, updateUser);
router.delete('/delete-user/:id', authentication, ownerShip, deleteUser);
router.get('/logout', authentication, logout);

module.exports = router;