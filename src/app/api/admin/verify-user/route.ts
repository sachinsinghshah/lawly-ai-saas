import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

// This is for development only!
// In production, you'd want proper admin authentication
export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      )
    }

    // Check if we have the service role key (admin privileges)
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!serviceRoleKey) {
      return NextResponse.json(
        { error: 'Service role key not configured. Add SUPABASE_SERVICE_ROLE_KEY to your .env.local' },
        { status: 500 }
      )
    }

    // Create admin client with service role key
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      serviceRoleKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    // Find the user by email
    const { data: user, error: getUserError } = await supabaseAdmin.auth.admin.getUserByEmail(email)

    if (getUserError) {
      console.error('Error finding user:', getUserError)
      return NextResponse.json(
        { error: `User not found: ${getUserError.message}` },
        { status: 404 }
      )
    }

    if (!user) {
      return NextResponse.json(
        { error: 'User not found with that email' },
        { status: 404 }
      )
    }

    // Update the user to mark email as confirmed
    const { data: updatedUser, error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
      user.user.id,
      {
        email_confirm: true,
      }
    )

    if (updateError) {
      console.error('Error updating user:', updateError)
      return NextResponse.json(
        { error: `Failed to verify user: ${updateError.message}` },
        { status: 500 }
      )
    }

    console.log(`Manually verified user: ${email}`)

    return NextResponse.json({
      success: true,
      message: `User ${email} has been manually verified`,
      user: {
        id: updatedUser.user.id,
        email: updatedUser.user.email,
        email_confirmed_at: updatedUser.user.email_confirmed_at,
      }
    })

  } catch (error) {
    console.error('Admin verify user error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}


