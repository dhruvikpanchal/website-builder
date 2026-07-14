import 'dotenv/config';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import prisma from './prisma';
const trustedOrigins = process.env.TRUSTED_ORIGINS?.split(',') || [];
export const auth = betterAuth({
    database: prismaAdapter(prisma, {
        provider: 'postgresql',
    }),
    user: {
        deleteUser: { enabled: true },
    },
    emailAndPassword: {
        enabled: true,
        validatePassword: (password) => {
            if (password.length < 8 && password.length > 15) {
                throw new Error('Password must be between 8 and 15 characters');
            }
        },
    },
    trustedOrigins,
    baseURL: process.env.BETTER_AUTH_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    advanced: {
        cookies: {
            session_token: {
                name: 'auth_session',
                attributes: {
                    httpOnly: true,
                    secure: process.env.NODE_ENV === 'production',
                    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
                    path: '/',
                },
            },
        },
    },
});
