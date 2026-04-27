import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { User } from '../db/models/user.js'

export async function createUser({ username, password }) {
  const cleanUsername = String(username).trim()
  const cleanPassword = String(password)

  const existingUser = await User.findOne({ username: cleanUsername })
  if (existingUser) {
    throw new Error(
      'failed to create the user, does the username already exist?',
    )
  }

  const hashedPassword = await bcrypt.hash(cleanPassword, 10)

  const user = new User({
    username: cleanUsername,
    password: hashedPassword,
  })

  return await user.save()
}

export async function loginUser({ username, password }) {
  const cleanUsername = String(username).trim()
  const cleanPassword = String(password)

  const user = await User.findOne({ username: cleanUsername })

  if (!user) {
    throw new Error(
      'login failed, did you enter the correct username/password?',
    )
  }

  const isPasswordCorrect = await bcrypt.compare(cleanPassword, user.password)

  if (!isPasswordCorrect) {
    throw new Error(
      'login failed, did you enter the correct username/password?',
    )
  }

  const token = jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, {
    expiresIn: '24h',
  })

  return token
}

export async function getUserInfoById(userId) {
  try {
    const user = await User.findById(userId)

    if (!user) {
      return { username: userId }
    }

    return { username: user.username }
  } catch (err) {
    return { username: userId }
  }
}
