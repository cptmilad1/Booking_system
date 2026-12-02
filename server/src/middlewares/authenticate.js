const jwt = require('jsonwebtoken')
const pool = require('../../db/base/pool')

const authentication = async(req,res,next)=>{
    try{
        const token = req.cookies?.access_token
        if(!token)return res.status(401).json({message: "Authenticate required"})
        const decode = jwt.verify(token, process.env.JWT_SECRET)
        const result = await pool.query(`select role from users where id=$1`, [decode.userId])
        if(result.rowCount == 0) return res.status(401).json({message: "User Not found"})
        const user = result.rows[0]
        decode.role = user.role
        req.user = decode
        next()
    }catch(err){
        if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError') {
            return res.status(401).json({ message: "Invalid or expired access token." })
        }
        return res.json({message: "Validation Error!"})
    }
}
module.exports = authentication;
