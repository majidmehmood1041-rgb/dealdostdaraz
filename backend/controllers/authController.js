import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import { ApiError } from '../middleware/error.js';
import { signToken } from '../utils/token.js';
import { isEmail, isStrongPassword, PASSWORD_MESSAGE } from '../utils/validators.js';

const sendAuth = (res, user, status = 200) =>
  res.status(status).json({ token: signToken(user._id), user });

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name = '', email = '', password = '', confirmPassword } = req.body;
  if (name.trim().length < 2) throw new ApiError(400, 'Please enter your full name');
  if (!isEmail(email)) throw new ApiError(400, 'Please enter a valid email address');
  if (!isStrongPassword(password)) throw new ApiError(400, PASSWORD_MESSAGE);
  if (confirmPassword !== undefined && confirmPassword !== password) {
    throw new ApiError(400, 'Passwords do not match');
  }
  if (await User.exists({ email: email.toLowerCase() })) {
    throw new ApiError(409, 'An account with this email already exists');
  }
  const user = await User.create({ name: name.trim(), email, password });
  sendAuth(res, user, 201);
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email = '', password = '' } = req.body;
  if (!email || !password) throw new ApiError(400, 'Email and password are required');
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  if (user.isBlocked) throw new ApiError(403, 'Your account has been blocked');
  sendAuth(res, user);
});

// GET /api/auth/me
export const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('wishlist', 'title slug price originalPrice images rating numReviews');
  res.json({ user });
});

// PUT /api/auth/profile
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  if (name !== undefined) {
    if (name.trim().length < 2) throw new ApiError(400, 'Please enter your full name');
    req.user.name = name.trim();
  }
  if (phone !== undefined) req.user.phone = phone.trim();
  await req.user.save();
  res.json({ user: req.user });
});

// PUT /api/auth/password
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword = '', newPassword = '' } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(currentPassword))) throw new ApiError(400, 'Current password is incorrect');
  if (!isStrongPassword(newPassword)) throw new ApiError(400, PASSWORD_MESSAGE);
  user.password = newPassword;
  await user.save();
  sendAuth(res, user);
});

// POST /api/auth/wishlist/:productId  (toggle)
export const toggleWishlist = asyncHandler(async (req, res) => {
  const id = req.params.productId;
  const has = req.user.wishlist.some((p) => p.toString() === id);
  req.user.wishlist = has ? req.user.wishlist.filter((p) => p.toString() !== id) : [...req.user.wishlist, id];
  await req.user.save();
  res.json({ wishlist: req.user.wishlist, added: !has });
});
