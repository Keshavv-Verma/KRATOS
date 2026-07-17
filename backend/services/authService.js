import User from '../models/User.js';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt.js';

export const registerService = async (name, email, password) => {
  console.log('registerService called with:', { name, email });
  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new Error('Email already registered');
    }

    console.log('Creating user...');
    const user = await User.create({
      name,
      email,
      passwordHash: password,
    });

    console.log('User created:', user._id);
    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    console.log('Tokens generated');
    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
      accessToken,
      refreshToken,
    };
  } catch (error) {
    console.error('registerService error:', error);
    throw error;
  }
};

export const loginService = async (email, password) => {
  const user = await User.findOne({ email });
  if (!user) {
    throw new Error('Invalid credentials');
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new Error('Invalid credentials');
  }

  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
    },
    accessToken,
    refreshToken,
  };
};

export const refreshService = async (refreshToken) => {
  const { verifyRefreshToken } = await import('../utils/jwt.js');
  const decoded = verifyRefreshToken(refreshToken);

  const user = await User.findById(decoded.userId);
  if (!user) {
    throw new Error('User not found');
  }

  const accessToken = generateAccessToken(user._id);
  const newRefreshToken = generateRefreshToken(user._id);

  return {
    accessToken,
    refreshToken: newRefreshToken,
  };
};
