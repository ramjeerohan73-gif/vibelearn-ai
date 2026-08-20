import express from 'express';
import { register, login, verifyInstitutionUser, getProfile, logout } from '../controllers/authController.js';
import { authenticate, authorize, authorizeAccountType } from '../middleware/auth.js';
import { validateLoginInput, validateRegistrationInput, validateInstitutionVerification, sanitizeInput } from '../middleware/validation.js';

const router = express.Router();

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 */
router.post('/register', sanitizeInput, validateRegistrationInput, register);

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post('/login', sanitizeInput, validateLoginInput, login);

/**
 * @route   POST /api/auth/verify-institution
 * @desc    Second step verification for institution users
 * @access  Public
 */
router.post('/verify-institution', sanitizeInput, validateInstitutionVerification, verifyInstitutionUser);

/**
 * @route   GET /api/auth/profile
 * @desc    Get current user profile
 * @access  Private
 */
router.get('/profile', authenticate, getProfile);

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user
 * @access  Private
 */
router.post('/logout', authenticate, logout);

export default router;
