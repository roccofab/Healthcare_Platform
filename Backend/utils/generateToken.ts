import jwt, { Secret, SignOptions } from 'jsonwebtoken';

export interface jwtPayload {
    userId: number;
    role: string;
}

/**
 *  Generates a JWT token for a given user ID and role.
 *  The token is signed using the secret defined in the environment variable `JWT_SECRET` and is set to expire in 1 hour.
 * @param userId 
 * @param role 
 * @returns 
 */
export const generateToken = (
    userId: number,
    role: string
): string => {
    const secret = process.env.JWT_SECRET

    if (!secret)
        throw new Error('JWT_SECRET is not defined in environment variables');


    const payload: jwtPayload = {
        userId,
        role
    };

    return jwt.sign(payload, secret, { expiresIn: '1h' });
}