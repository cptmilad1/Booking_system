require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') })

const http = require('http')
const express = require('express')
const cookieParser = require('cookie-parser')
const cors = require('cors')
const jwt = require('jsonwebtoken')
const { Server } = require('socket.io')
const app = express()
const server = http.createServer(app)
const authRouter = require('./auth/router/router')
const router = require('./router/router')
const errorHandler = require('./handlers/errorHandler')

const clientOrigin = process.env.CLIENT_URL || 'http://localhost:5173'
const io = new Server(server, {
  cors: {
    origin: clientOrigin,
    credentials: true,
  },
})

app.set('io', io)
app.use(cors({ origin: clientOrigin, credentials: true }))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())

io.use((socket, next) => {
  const cookies = socket.handshake.headers.cookie || ''
  const accessToken = cookies.match(/(?:^|;\s*)access_token=([^;]+)/)?.[1]
  if (!accessToken) return next(new Error('Authentication required'))

  try {
    const user = jwt.verify(decodeURIComponent(accessToken), process.env.JWT_SECRET)
    socket.data.userId = user.userId
    next()
  } catch {
    next(new Error('Invalid or expired access token'))
  }
})

io.on('connection', (socket) => {
  socket.join(`user:${socket.data.userId}`)
})

app.use('/auth', authRouter)
app.use('/', router)
app.use(errorHandler)

const port = process.env.PORT || 3000
server.listen(port, () => {
  console.log(`Server is running on port ${port}`)
})
