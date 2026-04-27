import jwt from 'jsonwebtoken'
import { getUserInfoById } from './services/users.js'
import {
  joinRoom,
  sendPublicMessage,
  getUserInfoBySocketId,
} from './services/chat.js'

export function handleSocket(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token

    if (!token) {
      return next(new Error('Authentication failed: no token'))
    }

    jwt.verify(token, process.env.JWT_SECRET, async (err, decodedToken) => {
      if (err) {
        return next(new Error('Authentication failed: invalid token'))
      }

      const userId = decodedToken.sub
      socket.user = await getUserInfoById(userId)

      next()
    })
  })

  io.on('connection', (socket) => {
    console.log('connected:', socket.id)

    joinRoom(io, socket, { room: 'public' })

    socket.on('chat.message', (room, message) => {
      console.log('ROOM:', room)
      console.log('MESSAGE:', message)

      sendPublicMessage(io, {
        username: socket.user.username,
        room,
        message,
      })
    })

    socket.on('chat.join', (room) => {
      joinRoom(io, socket, { room })
    })

    socket.on('user.info', async (socketId, callback) => {
      const userInfo = await getUserInfoBySocketId(io, socketId)
      callback(userInfo)
    })
  })
}
