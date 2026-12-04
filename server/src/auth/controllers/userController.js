const AppError = require('../../handlers/appError')
const Report = require('../../handlers/reporter')
const pool = require('../../db/base/pool')
const {createAccessToken, createHash, createVerificationCode, createRefreshToken, setAuthCookies, compareToken, clearAuthCookies, verifyRefreshToken} = require('../utils/jwtCreation')
const {sendVerificationEmail} = require('../utils/emailVerification')

function normlizeEmail(params){
    return params.toLowerCase()
}

async function signUp(req, res, next){
    try{
        const {name, email, password, phone} = req.body
        const normEmail = normlizeEmail(email)
        const hash = createHash(password)
        const user = await pool.query(`INSERT INTO users (name, email, password_hash, phone)
            VALUES($1, $2, $3, $4) RETURNING id`, [name, normEmail, hash, phone])
        if(user.rowCount == 0) throw new AppError(404, "Cannot Add User!")
        try{
            let verification = null
            let codeStored = false
            for (let attempt = 0; attempt < 10 && !codeStored; attempt += 1) {
            verification = await createVerificationCode()
            const codeResult = await pool.query(
                `insert into verify_token (user_id, token, expire_at)
                values($1, $2, NOW() + INTERVAL '15 minutes')
                on conflict (token) do nothing
                returning token`,
                [user.rows[0].id, verification],
                    )
            codeStored = codeResult.rowCount === 1
                }
            if (!codeStored) throw new AppError(503, 'Could not generate a unique email verification code.')
            await sendVerificationEmail(email, verification)
        }catch(err){
            next(err)
            }
        return Report(201, 'Signup successfully', {user : user.rows[0]}, res)
        }catch(err){
            next(err)
        }
}

async function verifyCode(req, res) {
    let {code} = req.body
    const token = await pool.query(`SELECT * FROM verify_token WHERE token = $1`, [code])
    const user = await pool.query(`SELECT * FROM users WHERE id = $1`, [token.rows[0].user_id])
    if(token.rowCount == 0) throw new AppError(404, "Invalid verification code!")
    if(token.rows[0].expire_at < new Date()) throw new AppError(400, "Verification code expired!")
    if(token.rows[0].is_verified) throw new AppError(400, "Verification code already used!")
    await pool.query(`UPDATE verify_token SET is_verified = true WHERE token = $1`, [code])
    const accessToken = createAccessToken(user.rows[0])
    const refreshToken = createRefreshToken(user.rows[0].id)
    setAuthCookies(res, accessToken, refreshToken)
    if(token.rowCount >= 1) await pool.query(`DELETE FROM verify_token WHERE token = $1`, [code])
    return Report(200, 'Verification successful', {token : token.rows[0]}, res)
}

async function login(req, res){
    const {email, password} = req.body
    const normEmail = normlizeEmail(email)
    const user = await pool.query(`SELECT * FROM users WHERE email = $1`, [normEmail])
    if(user.rowCount == 0) throw new AppError(404, "User not found!")
    const compare = compareToken(password, user.rows[0].password_hash)
    if(!compare) throw new AppError(401, "Invalid password!")
    const accessToken = createAccessToken(user.rows[0])
    const refreshToken = createRefreshToken(user.rows[0].id)
    setAuthCookies(res, accessToken, refreshToken)
    return Report(200, 'Login successful', {user : user.rows[0]}, res)
}

async function refreshToken(req, res){
    const refreshToken = req.cookies.refresh_token
    if(!refreshToken) throw new AppError(401, "Refresh token not found!")
    const userId = verifyRefreshToken(refreshToken)
    const user = await pool.query(`SELECT * FROM users WHERE id = $1`, [userId])
    if(user.rowCount == 0) throw new AppError(404, "User not found!")
    const accessToken = createAccessToken(user.rows[0])
    const newRefreshToken = createRefreshToken(user.rows[0].id)
    setAuthCookies(res, accessToken, newRefreshToken)
    return Report(200, 'Token refreshed successfully', res)
}

async function getAllUsers(req, res){
    const users = await pool.query(`SELECT * FROM users`)
    return Report(200, 'Users fetched successfully', {users : users.rows}, res)
}

async function getUserById(req, res){
    const {id} = req.params
    const user = await pool.query(`SELECT * FROM users WHERE id = $1`, [id])
    if(user.rowCount == 0) throw new AppError(404, "User not found!")
    return Report(200, 'User fetched successfully', {user : user.rows[0]}, res)
}

async function updateUser(req, res){
    const {id} = req.params
    const {name, email, phone} = req.body
    const normEmail = normlizeEmail(email)
    const user = await pool.query(`UPDATE users SET name = $1, email = $2, phone = $3 WHERE id = $4 RETURNING *`, [name, normEmail, phone, id])
    if(user.rowCount == 0) throw new AppError(404, "User not found!")
    return Report(200, 'User updated successfully', {user : user.rows[0]}, res)
}

async function deleteUser(req, res){
    const {id} = req.params
    const user = await pool.query(`DELETE FROM users WHERE id = $1 RETURNING *`, [id])
    if(user.rowCount == 0) throw new AppError(404, "User not found!")
    return Report(200, 'User deleted successfully', {user : user.rows[0]}, res)
}

async function logout(req, res){
    clearAuthCookies(res)
    return Report(200, 'Logout successful', {}, res)
}

module.exports = {signUp, verifyCode, login, refreshToken, logout, getAllUsers, getUserById, updateUser, deleteUser}