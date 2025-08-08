// import { NextResponse } from 'next/server';
// import type { NextRequest } from 'next/server';
// import { createMiddlewareClient } from '@supabase/auth-helpers/nextjs';

// export async function middleware(req: NextRequest) {
//   const res = NextResponse.next();
//   const supabase = createMiddlewareClient({ req, res });

//   const { data: { user }, error } = await supabase.auth.getUser();

//   console.log("🔍 Middleware triggered for:", req.nextUrl.pathname);
//   console.log("👤 Supabase user:", user);
//   if (error) console.log("❌ Supabase auth error:", error);

//   // Define all protected paths
//   const protectedPaths = ['/', '/dashboard', '/cart', '/checkout'];

//   const pathname = req.nextUrl.pathname;
//   const isProtected = protectedPaths.some((path) =>
//     pathname === path || pathname.startsWith(path)
//   );

//   console.log("🔐 Is protected route:", isProtected);

//   if (isProtected && !user) {
//     const redirectUrl = req.nextUrl.clone();
//     redirectUrl.pathname = '/login';
//     console.log("🚪 Redirecting to login...");
//     return NextResponse.redirect(redirectUrl);
//   }

//   console.log("✅ Access granted.");
//   return res;
// }

// export const config = {
//   matcher: ['/', '/dashboard/:path*', '/cart/:path*', '/checkout/:path*'],
// };
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();

  // Create Supabase client with auth
  const supabase = createMiddlewareClient({ req, res });

  // Get authenticated user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  console.log('User:', user); // ✅ Log user object

  // Protected paths (including /)
  const protectedPaths = ['/', '/dashboard', '/cart', '/checkout'];
  const isProtected = protectedPaths.some((path) => req.nextUrl.pathname.startsWith(path));

  if (isProtected && !user) {
    // Redirect to login if not authenticated
    const redirectUrl = req.nextUrl.clone();
    redirectUrl.pathname = '/login';
    return NextResponse.redirect(redirectUrl);
  }

  return res;
}
