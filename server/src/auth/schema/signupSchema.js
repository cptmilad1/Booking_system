const { z } = require("zod");

const signupSchema = z.object({
    name: z.string().trim().min(2).max(100),
    email: z.email().trim().toLowerCase(),
    password: z.string().min(8).max(72),
    phone: z.string().trim().min(10).max(30).optional().or(z.literal(''))
})
module.exports = signupSchema