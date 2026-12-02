const bcrypt = require('bcrypt')

function createAccessToken(user) {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured')
  return jwt.sign(
    { userId: user.id, role: user.role},
    process.env.JWT_SECRET,
    { expiresIn: '1d' },
  )
}

function createRefreshToken(userId) {
  if (!process.env.JWT_REFRESH_SECRET) throw new Error('JWT_REFRESH_SECRET is not configured')
  return jwt.sign({ userId }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' })
}

function verifyRefreshToken(token) {
  if (!process.env.JWT_REFRESH_SECRET) throw new Error('JWT_REFRESH_SECRET is not configured')
  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET)
    return decoded.userId
  } catch (error) {
    throw new Error('Invalid refresh token')
  }
}

async function hashToken(token) {
  const hashed = await crypto.createHash('sha256').update(token).digest('hex')
  return hashed
}
async function createHash(params) {
  const hash = await bcrypt.hash(params, 10)
  return hash
}
async function compareToken(token, hashedToken) {
  const compare = await bcrypt.compare(token, hashedToken)
  return compare
}

function cookieOptions(sameSite) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production' && true,
    sameSite : 'none',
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
    const code = await crypto.randomInt(0, 1_000_000).toString().padStart(6, '0')
    return code
}

function clearAuthCookies(res) {
  res.clearCookie('access_token', cookieOptions('lax'))
  res.clearCookie('refresh_token', cookieOptions('strict'))
}

module.exports = { createAccessToken, createRefreshToken, hashToken, setAuthCookies, compareToken, createVerificationCode, createHash, clearAuthCookies, verifyRefreshToken }