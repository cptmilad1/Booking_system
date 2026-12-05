const AppError = require('../../handlers/appError')
const Report = require('../../handlers/reporter')
const pool = require('../../db/base/pool')
const crypto = require('crypto')
const {
    createAccessToken,
    createHash,
    createVerificationCode,
    createRefreshToken,
    setAuthCookies,
    compareToken,
    clearAuthCookies,
    verifyRefreshToken,
} = require('../utils/jwtCreation')
const {sendVerificationEmail, sendResetEmail} = require('../utils/emailVerification')

function normalizeEmail(email) {
    return email.toLowerCase()
}

function publicUser(user) {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
    }
}

async function signUp(req, res, next) {
    try {
        const {name, email, password, phone} = req.body
        const passwordHash = await createHash(password)
        const result = await pool.query(
            `INSERT INTO users (name, email, password_hash, phone)
             VALUES ($1, $2, $3, $4)
             RETURNING id, name, email, phone, role`,
            [name, normalizeEmail(email), passwordHash, phone],
        )
        const user = result.rows[0]
        let codeStored = false
        let verificationCode

        for (let attempt = 0; attempt < 10 && !codeStored; attempt += 1) {
            verificationCode = await createVerificationCode()
            const codeResult = await pool.query(
                `INSERT INTO verify_token (user_id, token, expire_at)
                 VALUES ($1, $2, NOW() + INTERVAL '15 minutes')
                 ON CONFLICT (token) DO NOTHING
                 RETURNING token`,
                [user.id, verificationCode],
            )
            codeStored = codeResult.rowCount === 1
        }

        if (!codeStored) throw new AppError(503, 'Could not generate an email verification code.')
        await sendVerificationEmail(email, verificationCode)
        return Report(201, 'Signup successful', {user: publicUser(user)}, res)
    } catch (error) {
        next(error)
    }
}

async function verifyCode(req, res) {
    const result = await pool.query(
        `SELECT token, user_id, expire_at, is_verified
         FROM verify_token WHERE token = $1`,
        [req.body.code],
    )
    if (!result.rowCount) throw new AppError(404, 'Invalid verification code!')
    const verification = result.rows[0]
    if (verification.expire_at < new Date()) throw new AppError(400, 'Verification code expired!')
    if (verification.is_verified) throw new AppError(400, 'Verification code already used!')

    const userResult = await pool.query(
        `SELECT id, name, email, phone, role FROM users WHERE id = $1`,
        [verification.user_id],
    )
    if (!userResult.rowCount) throw new AppError(404, 'User not found!')

    await pool.query(`DELETE FROM verify_token WHERE token = $1`, [verification.token])
    const user = userResult.rows[0]
    const accessToken = createAccessToken(user)
    const refreshToken = await createRefreshToken(user.id)
    setAuthCookies(res, accessToken, refreshToken)
    return Report(200, 'Verification successful', {user: publicUser(user)}, res)
}

async function login(req, res) {
    const {email, password} = req.body
    if (!email || !password) throw new AppError(400, 'Email and password are required.')

    const result = await pool.query(
        `SELECT id, name, email, phone, role, password_hash
         FROM users WHERE email = $1`,
        [normalizeEmail(email)],
    )
    if (!result.rowCount) throw new AppError(401, 'Invalid email or password.')

    const user = result.rows[0]
    if (!/^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(user.password_hash)) {
        throw new AppError(401, 'رمز این حساب به‌درستی ذخیره نشده است. از گزینهٔ بازیابی رمز استفاده کنید.')
    }
    if (!await compareToken(password, user.password_hash)) {
        throw new AppError(401, 'Invalid email or password.')
    }

    const accessToken = createAccessToken(user)
    const refreshToken = await createRefreshToken(user.id)
    setAuthCookies(res, accessToken, refreshToken)
    return Report(200, 'Login successful', {user: publicUser(user)}, res)
}

async function requestPasswordReset(req, res) {
    const email = normalizeEmail(req.body.email)
    const result = await pool.query(`SELECT id FROM users WHERE email = $1`, [email])

    if (result.rowCount) {
        const userId = result.rows[0].id
        let token = null
        let tokenStored = false

        for (let attempt = 0; attempt < 5 && !tokenStored; attempt += 1) {
            token = crypto.randomBytes(32).toString('hex')
            const stored = await pool.query(
                `INSERT INTO verify_token (user_id, token, expire_at)
                 VALUES ($1, $2, NOW() + INTERVAL '15 minutes')
                 ON CONFLICT (token) DO NOTHING
                 RETURNING token`,
                [userId, token],
            )
            tokenStored = stored.rowCount === 1
        }

        if (!tokenStored) throw new AppError(503, 'Could not create a password reset link.')
        try {
            await sendResetEmail(email, token)
        } catch (error) {
            await pool.query(`DELETE FROM verify_token WHERE token = $1`, [token])
            throw error
        }
    }

    return Report(200, 'If the account exists, a reset link has been sent.', {}, res)
}

async function resetPassword(req, res) {
    const client = await pool.connect()
    try {
        await client.query('BEGIN')
        const result = await client.query(
            `SELECT user_id, expire_at FROM verify_token
             WHERE token = $1 FOR UPDATE`,
            [req.body.token],
        )
        if (!result.rowCount) throw new AppError(400, 'پیوند بازیابی نامعتبر یا استفاده‌شده است.')
        if (result.rows[0].expire_at < new Date()) {
            throw new AppError(400, 'مهلت پیوند بازیابی به پایان رسیده است.')
        }

        const passwordHash = await createHash(req.body.password)
        await client.query(
            `UPDATE users SET password_hash = $1 WHERE id = $2`,
            [passwordHash, result.rows[0].user_id],
        )
        await client.query(`DELETE FROM verify_token WHERE token = $1`, [req.body.token])
        await client.query('COMMIT')
        return Report(200, 'رمز عبور با موفقیت تغییر کرد.', {}, res)
    } catch (error) {
        await client.query('ROLLBACK')
        throw error
    } finally {
        client.release()
    }
}

async function refreshToken(req, res) {
    const refreshToken = req.cookies.refresh_token
    if (!refreshToken) throw new AppError(401, 'Refresh token not found!')

    let userId
    try {
        userId = await verifyRefreshToken(refreshToken)
    } catch {
        clearAuthCookies(res)
        throw new AppError(401, 'Invalid refresh token!')
    }

    const result = await pool.query(
        `SELECT id, name, email, phone, role FROM users WHERE id = $1`,
        [userId],
    )
    if (!result.rowCount) throw new AppError(404, 'User not found!')

    const user = result.rows[0]
    const accessToken = createAccessToken(user)
    const newRefreshToken = await createRefreshToken(user.id)
    setAuthCookies(res, accessToken, newRefreshToken)
    return Report(200, 'Token refreshed successfully', {}, res)
}

async function getCurrentUser(req, res) {
    const result = await pool.query(
        `SELECT id, name, email, phone, role FROM users WHERE id = $1`,
        [req.user.userId],
    )
    if (!result.rowCount) throw new AppError(404, 'User not found!')
    return Report(200, 'User fetched successfully', {user: publicUser(result.rows[0])}, res)
}

async function getAllUsers(req, res) {
    const result = await pool.query(
        `SELECT id, name, email, phone, role, created_at FROM users`,
    )
    return Report(200, 'Users fetched successfully', {users: result.rows}, res)
}

async function getUserById(req, res) {
    const result = await pool.query(
        `SELECT id, name, email, phone, role, created_at FROM users WHERE id = $1`,
        [req.params.id],
    )
    if (!result.rowCount) throw new AppError(404, 'User not found!')
    return Report(200, 'User fetched successfully', {user: result.rows[0]}, res)
}

async function updateUser(req, res) {
    const {name, email, phone} = req.body
    const result = await pool.query(
        `UPDATE users SET name = $1, email = $2, phone = $3
         WHERE id = $4
         RETURNING id, name, email, phone, role, created_at`,
        [name, normalizeEmail(email), phone, req.params.id],
    )
    if (!result.rowCount) throw new AppError(404, 'User not found!')
    return Report(200, 'User updated successfully', {user: result.rows[0]}, res)
}

async function deleteUser(req, res) {
    const result = await pool.query(
        `DELETE FROM users WHERE id = $1
         RETURNING id, name, email, phone, role`,
        [req.params.id],
    )
    if (!result.rowCount) throw new AppError(404, 'User not found!')
    return Report(200, 'User deleted successfully', {user: result.rows[0]}, res)
}

async function logout(req, res) {
    clearAuthCookies(res)
    return Report(200, 'Logout successful', {}, res)
}

module.exports = {
    signUp,
    verifyCode,
    login,
    requestPasswordReset,
    resetPassword,
    refreshToken,
    getCurrentUser,
    logout,
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser,
}
