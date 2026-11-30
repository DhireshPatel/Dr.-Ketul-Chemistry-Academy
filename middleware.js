import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';

// Protects every /admin/* route (except the login page).
// A visitor must be signed in with Supabase Auth AND have role = 'admin' in the profiles table.
export async function middleware(request) {
  const { pathname } = request.nextUrl;

  if (pathname === '/admin/login') {
    return NextResponse.next();
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  const toLogin = (reason) => {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/admin/login';
    loginUrl.search = reason ? `?error=${reason}` : '';
    return NextResponse.redirect(loginUrl);
  };

  if (!url || !key) return toLogin('config');

  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return toLogin('');

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  if (!profile || profile.role !== 'admin') return toLogin('unauthorized');

  return response;
}

export const config = {
  matcher: ['/admin/:path*'],
};
