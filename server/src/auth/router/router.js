const express = require('express');
const { validate } = require('../middlewares/validator');
const signupSchema = require('../schema/signupSchema');
const loginSchema = require('../schema/loginSchema');
const { z } = require('zod');
const {
  signUp,
  login,
  verifyCode,
  requestPasswordReset,
  resetPassword,
  logout,
  refreshToken,
  getCurrentUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
} = require('../controllers/userController');
const authentication = require('../../middlewares/authenticate');
const authorize = require('../middlewares/authorize');
const ownerShip = require('../../middlewares/ownerShip');
const router = express.Router();

router.get('/', (req, res) => {
  res.send('Auth route');
});

router.post('/signup', validate(signupSchema), signUp);
router.post('/login', validate(loginSchema), login);
router.post('/verify', validate(z.object({ code: z.string().regex(/^\d{6}$/) })), verifyCode);
router.post('/forgot-password', validate(z.object({ email: z.email().trim().toLowerCase() })), requestPasswordReset);
router.post('/reset-password', validate(z.object({
  token: z.string().regex(/^[a-f0-9]{64}$/),
  password: z.string().min(8).max(72),
})), resetPassword);
router.get('/me', authentication, getCurrentUser);
router.get('/refresh-token', refreshToken);
router.get('/get-users', authentication,  authorize('admin'), getAllUsers);
router.get('/get-user/:id', authentication, ownerShip, getUserById);
router.put('/update-user/:id', authentication, ownerShip, updateUser);
router.delete('/delete-user/:id', authentication, ownerShip, deleteUser);
router.get('/logout', logout);

module.exports = router;