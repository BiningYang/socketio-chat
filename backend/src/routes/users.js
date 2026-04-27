import { createUser, loginUser, getUserInfoById } from '../services/users.js'

export function userRoutes(app) {
  app.post('/api/v1/user/signup', async (req, res) => {
    try {
      const user = await createUser(req.body)

      return res.status(201).json({
        username: user.username,
      })
    } catch (err) {
      console.log('🔥 SIGNUP ERROR:', err)

      return res.status(400).json({
        error: err.message || 'failed to create user',
      })
    }
  })

  app.post('/api/v1/user/login', async (req, res) => {
    try {
      const token = await loginUser(req.body)

      return res.status(200).json({
        token,
      })
    } catch (err) {
      console.log('🔥 LOGIN ERROR:', err)

      return res.status(400).json({
        error: err.message || 'login failed',
      })
    }
  })

  app.get('/api/v1/users/:id', async (req, res) => {
    try {
      const userInfo = await getUserInfoById(req.params.id)

      return res.status(200).json(userInfo)
    } catch (err) {
      console.log('🔥 GET USER ERROR:', err)

      return res.status(500).json({
        error: err.message || 'failed to get user',
      })
    }
  })
}
