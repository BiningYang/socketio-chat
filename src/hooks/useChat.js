import { useEffect, useState } from 'react'
import { useSocket } from '../contexts/SocketIOContext.jsx'

export function useChat() {
  const { socket } = useSocket()
  const [messages, setMessages] = useState([])
  const [currentRoom, setCurrentRoom] = useState('public')

  function receiveMessage(message) {
    setMessages((messages) => [...messages, message])
  }

  function clearMessages() {
    setMessages([])
  }

  function switchRoom(room) {
    setCurrentRoom(room)
  }

  function joinRoom(room) {
    socket.emit('chat.join', room)
    switchRoom(room)
  }

  async function getRooms() {
    const userInfo = await socket.emitWithAck('user.info', socket.id)
    const rooms = userInfo.rooms.filter((room) => room !== socket.id)
    return rooms
  }

  useEffect(() => {
    if (!socket) return

    socket.on('chat.message', receiveMessage)

    return () => {
      socket.off('chat.message', receiveMessage)
    }
  }, [socket])

  async function sendMessage(message) {
    if (!socket || !message.trim()) return

    if (message.startsWith('/')) {
      const [command, ...args] = message.substring(1).split(' ')

      switch (command) {
        case 'clear':
          clearMessages()
          break

        case 'rooms': {
          const rooms = await getRooms()

          receiveMessage({
            message: `You are in: ${rooms.join(', ')}`,
          })
          break
        }

        case 'join': {
          if (args.length === 0) {
            receiveMessage({
              message: 'Please provide a room name: /join <room>',
            })
            break
          }

          const room = args[0]
          const rooms = await getRooms()

          if (rooms.includes(room)) {
            receiveMessage({
              message: `You are already in room "${room}".`,
            })
            break
          }

          joinRoom(room)

          receiveMessage({
            message: `Switched to room "${room}".`,
          })

          break
        }

        case 'switch': {
          if (args.length === 0) {
            receiveMessage({
              message: 'Please provide a room name: /switch <room>',
            })
            break
          }

          const room = args[0]
          const rooms = await getRooms()

          if (!rooms.includes(room)) {
            receiveMessage({
              message: `You are not in room "${room}". Type "/join ${room}" to join it first.`,
            })
            break
          }

          switchRoom(room)

          receiveMessage({
            message: `Switched to room "${room}".`,
          })

          break
        }

        default:
          receiveMessage({
            message: `Unknown command: ${command}`,
          })
          break
      }
    } else {
      socket.emit('chat.message', currentRoom, message)
    }
  }

  return { messages, sendMessage }
}
