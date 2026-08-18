import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
    let response = NextResponse.next({
        request: {
            headers: request.headers,
        },
    })

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return request.cookies.get(name)?.value
                },
                set(name: string, value: string, options: CookieOptions) {
                    request.cookies.set({
                        name,
                        value,
                        ...options,
                    })
                    response = NextResponse.next({
                        request: {
                            headers: request.headers,
                        },
                    })
                    response.cookies.set({
                        name,
                        value,
                        ...options,
                    })
                },
                remove(name: string, options: CookieOptions) {
                    request.cookies.set({
                        name,
                        value: '',
                        ...options,
                    })
                    response = NextResponse.next({
                        request: {
                            headers: request.headers,
                        },
                    })
                    response.cookies.set({
                        name,
                        value: '',
                        ...options,
                    })
                },
            },
        }
    )

    const { data: { user } } = await supabase.auth.getUser()

    // 1. Authentication Check
    const isProtected = request.nextUrl.pathname.startsWith('/organizer') ||
        request.nextUrl.pathname.startsWith('/participant') ||
        request.nextUrl.pathname.startsWith('/chatbot') ||
        request.nextUrl.pathname.startsWith('/map') ||
        request.nextUrl.pathname.startsWith('/profile') ||
        request.nextUrl.pathname.startsWith('/admin');

    if (isProtected && !user) {
        return NextResponse.redirect(new URL('/login', request.url))
    }

    // 2. Role-Based Access Control (RBAC)
    if (user) {
        // We need the role for both RBAC and Auth page redirects
        const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .single();

        const role = profile?.role || 'participant';

        // Admin Access Control
        if (request.nextUrl.pathname.startsWith('/admin') && role !== 'admin') {
            // Redirect non-admins to their respective dashboards
            return NextResponse.redirect(new URL(`/${role === 'admin' ? 'admin' : role}`, request.url));
        }

        // Restrict Participants from Organizer paths (Admins allowed)
        if (request.nextUrl.pathname.startsWith('/organizer') && role !== 'organizer' && role !== 'admin') {
            return NextResponse.redirect(new URL('/participant', request.url));
        }

        // Restrict Organizers/Admins from Participant paths (optional, but good for separation)
        if (request.nextUrl.pathname.startsWith('/participant') && role !== 'participant') {
            // Admins can access participant view if needed, but let's default to redirecting to admin
            if (role === 'admin') return NextResponse.redirect(new URL('/admin', request.url));
            return NextResponse.redirect(new URL('/organizer', request.url));
        }

        // 3. Auth pages check (redirect logged in users to dashboard)
        const isAuthPage = request.nextUrl.pathname.startsWith('/login') ||
            request.nextUrl.pathname.startsWith('/register');

        if (isAuthPage) {
            return NextResponse.redirect(new URL(`/${role}`, request.url))
        }
    }

    return response
}
