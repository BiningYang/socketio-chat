import { useAuth } from '../contexts/AuthContext.jsx'
import { useSocket } from '../contexts/SocketIOContext.jsx'

export function Header() {
  const [token, setToken] = useAuth()
  const { socket } = useSocket()

  const handleLogout = () => {
    if (socket) {
      socket.disconnect()
    }
    setToken(null)
  }

  return (
    <div>
      {token ? (
        <>
          {/* ❌ 不再显示 token */}
          <p>Logged in</p>

          <button onClick={handleLogout}>Logout</button>
        </>
      ) : (
        <p>
          <a href='/login'>Log In</a> | <a href='/signup'>Sign Up</a>
        </p>
      )}
    </div>
  )
}
