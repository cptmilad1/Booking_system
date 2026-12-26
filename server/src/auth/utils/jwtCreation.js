const bcrypt = require('bcrypt')
const crypto = require('crypto')
const jwt = require('jsonwebtoken')
const pool = require('../../db/base/pool')

function createAccessToken(user) {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured')
  return jwt.sign(
    { userId: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '15m' },
  )
}

async function createRefreshToken(userId) {
  if (!process.env.JWT_REFRESH_SECRET) throw new Error('JWT_REFRESH_SECRET is not configured')
  const refreshToken = jwt.sign({ userId }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' })
  return refreshToken
}

async function verifyRefreshToken(token) {
  if (!process.env.JWT_REFRESH_SECRET) throw new Error('JWT_REFRESH_SECRET is not configured')
  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET)
    return decoded.userId
  } catch (error) {
    throw new Error('Invalid refresh token')
  }
}

async function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}

async function createHash(params) {
  return bcrypt.hash(params, 10)
}

async function compareToken(token, hashedToken) {
  return bcrypt.compare(token, hashedToken)
}

function cookieOptions(sameSite) {
  const isProduction = process.env.NODE_ENV === 'production'
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : sameSite,
    path: '/',
  }
}

function setAuthCookies(res, accessToken, refreshToken) {
  res.cookie('access_token', accessToken, {
    ...cookieOptions('lax'),
    maxAge: 15 * 60 * 1000,
  })
  res.cookie('refresh_token', refreshToken, {
    ...cookieOptions('strict'),
    maxAge: 7 * 24 * 60 * 60 * 1000,
  })
}

async function createVerificationCode() {
  return crypto.randomInt(0, 1_000_000).toString().padStart(6, '0')
}

function clearAuthCookies(res) {
  res.clearCookie('access_token', cookieOptions('lax'))
  res.clearCookie('refresh_token', cookieOptions('strict'))
}

module.exports = { createAccessToken, createRefreshToken, hashToken, setAuthCookies, compareToken, createVerificationCode, createHash, clearAuthCookies, verifyRefreshToken }
