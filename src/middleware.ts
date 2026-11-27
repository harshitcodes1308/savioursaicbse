import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/session-token';

const PROTECTED_PREFIXES = ['/dashboard', '/onboarding'];
const AUTH_PAGES = ['/login', '/signup'];

function matches(pathname: string, prefixes: string[]) {
    return prefixes.some((p) => pathname === p || pathname.startsWith(p + '/'));
}

async function verifyCreatorToken(token: string | undefined): Promise<boolean> {
    if (!token) return false;
    try {
        const secret = new TextEncoder().encode(process.env.JWT_SECRET + "-creator-panel");
        const { payload } = await jwtVerify(token, secret);
        return payload?.role === 'creator';
    } catch {
        return false;
    }
}

export default async function middleware(req: NextRequest) {
    const { pathname, search } = req.nextUrl;

    // ── Creator Portal Protection ──
    if (pathname.startsWith('/creator/dashboard')) {
        if (!(await verifyCreatorToken(req.cookies.get('creator-token')?.value))) {
            const res = NextResponse.redirect(new URL('/creator/login', req.url));
            res.cookies.delete('creator-token');
            return res;
        }
    }
    if (pathname === '/creator/login' && (await verifyCreatorToken(req.cookies.get('creator-token')?.value))) {
        return NextResponse.redirect(new URL('/creator/dashboard', req.url));
    }

    // ── Student session ──
    const isProtected = matches(pathname, PROTECTED_PREFIXES);
    const isAuthPage = matches(pathname, AUTH_PAGES);
    if (!isProtected && !isAuthPage) return NextResponse.next();

    const userId = await verifySessionToken(req.cookies.get(SESSION_COOKIE)?.value);

    if (isProtected && !userId) {
        const login = new URL('/login', req.url);
        login.searchParams.set('next', pathname + search);
        return NextResponse.redirect(login);
    }

    if (isAuthPage && userId) {
        return NextResponse.redirect(new URL('/dashboard', req.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/dashboard/:path*', '/onboarding/:path*', '/login', '/signup', '/creator/:path*'],
};
