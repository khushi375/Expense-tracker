import { Router } from 'express';
import { AuthController } from './auth.controller.js';

const router = Router();
const controller = new AuthController();

/**
 * @openapi
 * /auth/register:
 *   post:
 *     summary: Register a new user
 *     description: Sign up a new user, hashes passwords, and automatically copies system category defaults.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       201:
 *         description: User profile registered successfully.
 */
router.post('/register', controller.register);

/**
 * @openapi
 * /auth/login:
 *   post:
 *     summary: Log in standard user credentials
 *     description: Verifies user exists, runs bcrypt check, and issues authentication JWT token.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: User logged in, session token returned.
 */
router.post('/login', controller.login);

/**
 * @openapi
 * /auth/demo:
 *   post:
 *     summary: Recruiter Try Demo bypass Login
 *     description: Single click login endpoint loading the pre-seeded Guest Recruiter account.
 *     responses:
 *       200:
 *         description: Recruiter logged in, demo session token returned.
 */
router.post('/demo', controller.loginDemo);

export default router;
