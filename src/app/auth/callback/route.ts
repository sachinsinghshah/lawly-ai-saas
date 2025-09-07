import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const origin = requestUrl.origin
  const next = requestUrl.searchParams.get('next') ?? '/dashboard'

  console.log('Auth callback - Code received:', !!code)

  if (code) {
    const supabase = await createClient()
    
    try {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code)
      
      if (error) {
        console.error('Auth callback error:', error.message)
        return NextResponse.redirect(`${origin}/auth/auth-code-error?error=${encodeURIComponent(error.message)}`)
      }

      if (data?.user) {
        console.log('Auth callback success - User:', data.user.email)
        
        // Check if user email is confirmed
        if (data.user.email_confirmed_at) {
          console.log('Email confirmed, redirecting to:', next)
          return NextResponse.redirect(`${origin}${next}`)
        } else {
          console.log('Email not confirmed, redirecting to verify-email')
          return NextResponse.redirect(`${origin}/auth/verify-email`)
        }
      }
    } catch (error) {
      console.error('Auth callback exception:', error)
      return NextResponse.redirect(`${origin}/auth/auth-code-error?error=unexpected`)
    }
  }

  console.log('No code provided, redirecting to error page')
  // Return the user to an error page with instructions
  return NextResponse.redirect(`${origin}/auth/auth-code-error?error=no-code`)
}



