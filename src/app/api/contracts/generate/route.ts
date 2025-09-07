import { NextRequest, NextResponse } from 'next/server'
import { ContractGenerationService } from '@/services/contract-generation'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { templateContent, formData, contractType, templateName } = body

    // Validate required fields
    if (!templateContent || !formData || !contractType || !templateName) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check authentication
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Generate the contract
    const result = await ContractGenerationService.generateContract({
      templateContent,
      formData,
      contractType,
      templateName,
    })

    // Store the generated contract in the database
    const { error: dbError } = await supabase
      .from('contracts')
      .insert({
        user_id: user.id,
        title: result.title,
        content: result.content,
        type: contractType,
        template_data: formData,
        status: 'draft',
      })

    if (dbError) {
      console.error('Database error:', dbError)
      // Still return the contract even if database storage fails
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error('Contract generation error:', error)
    return NextResponse.json(
      { error: 'Failed to generate contract' },
      { status: 500 }
    )
  }
}
