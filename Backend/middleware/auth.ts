import { Request, Response, NextFunction } from "express";
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';

/**
 *authRequest extends the standard express request to include user information after token verification.
 *
 * Express Request contains all the standard properties and methods of an HTTP request, such as
 *      headers, body, query parameters...but it does not have user properties.
 * 
 * User is optional because it will only be populated after successful authentication
 */
export interface authRequest extends Request {
    user?: {
        userId: number;
        role: string;
    }
}

/**
 * Authenticate token and populates the user information in the request:
 *
 * - read authorization header from the  request.
 * 
 * - if authorization header exists split the header and get the second part(token).
 * 
 * - get the JWT secret from env variables; JWT secret is a string used to sign and verify JWT tokens. It should be kept secret and not hardcoded in the codebase.
 * 
 * - if token is not present return 401 status with message "Invalid token provided".
 * 
 * - if JWT secret is not defined, throw an error indicating that the JWT secret is not defined.
 * 
 * - verify the token using jwt.verify method, which checks the token's validity and decodes its payload. The decoded payload is expected to contain userId and role.
 * 
 * - if token verification is successful, the decoded user information is attached to the request object (req.user) for use in subsequent middleware or route handlers.
 *
 * @param req  - Express request object that may contain authorization header, JWT token, and optionally user property
 * @param res  - Express response
 * @param next - Express next function to pass control to the next middleware or route handler
 * @returns {Response | void} - Returns a 401 response if token is invalid or expired, otherwise calls next() to proceed to the next middleware or route handler  
 */
export const authenticateToken = (req: authRequest, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];
        const secret = process.env.JWT_SECRET;

        if (!token) {
            return res.status(401).json({ message: 'Invalid token provided' });
        }

        if (!secret) {
            throw new Error('JWT secret is not defined');
        }

        const decoded = jwt.verify(token, secret) as { userId: number; role: string };
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
}

/**
 * Rate limiter middleware for login route to prevent brute-force attacks.
 * The rate limiter uses the express-rate-limit package to manage the rate limiting logic.
 * It limits each IP address to a maximum of 3 login attempts within a 10-minute window.
 * If the limit is exceeded, it returns a 429 status code with a message 'too many login attempts, please try again later'.
 */
export const loginLimiter = rateLimit({
    windowMs: 10 * 60 * 1000, //10 minutes
    max: 3, // limit each IP to 3 login requests per windowMs
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    message: 'Too many login attempts, please try again later',
    handler: (req: Request, res: Response) => {
        res.status(429).json({ message: 'Too many login attempts, please try again later' });
    }
});