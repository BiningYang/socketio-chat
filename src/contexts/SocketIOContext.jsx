import { createContext, useState, useContext, useEffect } from 'react'
import { io } from 'socket.io-client'
import PropTypes from 'prop-types'
import { useAuth } from './AuthContext.jsx'

export const SocketIOContext = createContext({
  socket: null,
  status: 'disconnected',
  error: null,
})

export const SocketIOContextProvider = ({ children }) => {
  const [socket, setSocket] = useState(null)
  const [status, setStatus] = useState('disconnected')
  const [error, setError] = useState(null)

  const [token] = useAuth()

  useEffect(() => {
    if (!token) {
      if (socket) {
        socket.disconnect()
      }

      setSocket(null)
      setStatus('disconnected')
      setError(null)
      return
    }

    const socketInstance = io('http://localhost:3001', {
      query: window.location.search.substring(1),
      auth: { token },
    })

    socketInstance.on('connect', () => {
      console.log('connected to socket.io as', socketInstance.id)
      setStatus('connected')
      setError(null)
    })

    socketInstance.on('connect_error', (err) => {
      console.error('socket.io connect error:', err)
      setStatus('error')
      setError(err)
    })

    socketInstance.on('disconnect', () => {
      console.log('socket disconnected')
      setStatus('disconnected')
    })

    setSocket(socketInstance)

    return () => {
      socketInstance.disconnect()
    }
  }, [token])

  return (
    <SocketIOContext.Provider value={{ socket, status, error }}>
      {children}
    </SocketIOContext.Provider>
  )
}

SocketIOContextProvider.propTypes = {
  children: PropTypes.node.isRequired,
}

export function useSocket() {
  return useContext(SocketIOContext)
}
