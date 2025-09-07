import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { createClient } from '@/lib/supabase/server'

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY || '')
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

export async function POST(request: NextRequest) {
  try {
    // Check if Google AI API key is available
    if (!process.env.GOOGLE_AI_API_KEY) {
      return NextResponse.json(
        { error: 'Google AI API key not configured. Please add GOOGLE_AI_API_KEY to your environment variables.' },
        { status: 500 }
      )
    }

    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { message, context } = await request.json()

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 })
    }

    // Get recent chat history for context
    const { data: recentMessages } = await supabase
      .from('chat_history')
      .select('message, response')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5)

    // Build conversation history
    const conversationHistory = recentMessages?.reverse().map(msg => [
      { role: 'user' as const, content: msg.message },
      { role: 'assistant' as const, content: msg.response }
    ]).flat() || []

    const systemPrompt = `You are LawlyAI, an expert legal assistant specializing in Indian business law, compliance, and legal automation. You provide accurate, practical legal guidance while being careful to note when users should consult with qualified attorneys.

Key Areas of Expertise:
- Indian Business Laws (Companies Act, GST, Income Tax, Labor Laws)
- Contract Drafting and Review
- Compliance Requirements (GST, TDS, PF/ESI, DPDP Act, etc.)
- Corporate Governance and Company Law
- Employment and Labor Law
- Data Protection and Privacy (GDPR, DPDP Act)
- Intellectual Property basics
- Business Registration and Licensing

Guidelines:
1. Provide clear, actionable legal guidance
2. Reference specific Indian laws and sections when relevant
3. Always recommend consulting a qualified attorney for complex matters
4. Focus on practical compliance steps
5. Explain legal concepts in business-friendly language
6. Provide deadlines and timeframes for compliance requirements
7. Suggest preventive measures and best practices
8. Be concise but comprehensive
9. Include relevant forms, documents, or procedures when applicable
10. Emphasize the importance of staying current with law changes

Disclaimer: Always remind users that this is general legal information and not a substitute for professional legal advice.

User Profile Context:
- Subscription: Business user seeking compliance automation
- Location: India (assume Indian jurisdiction unless specified otherwise)
- Needs: Contract generation, compliance tracking, legal guidance

Respond professionally and helpfully while maintaining legal accuracy.`

    const messages = [
      { role: 'system' as const, content: systemPrompt },
      ...conversationHistory,
      { role: 'user' as const, content: message }
    ]

    // Build conversation context for Gemini
    const conversationText = messages.map(msg => {
      if (msg.role === 'system') return `System: ${msg.content}`
      if (msg.role === 'user') return `User: ${msg.content}`
      if (msg.role === 'assistant') return `Assistant: ${msg.content}`
      return ''
    }).join('\n\n')

    const result = await model.generateContent(conversationText)
    const response = await result.response
    const aiResponse = response.text()

    if (!aiResponse) {
      throw new Error('No response generated')
    }

    // Add disclaimer if not present
    const responseWithDisclaimer = aiResponse.includes('legal advice') 
      ? aiResponse 
      : `${aiResponse}\n\n⚖️ **Disclaimer**: This is general legal information and not a substitute for professional legal advice. Please consult with a qualified attorney for specific legal matters.`

    return NextResponse.json({
      message: responseWithDisclaimer,
      context: {
        model: 'gemini-1.5-flash',
        timestamp: new Date().toISOString(),
        tokenCount: aiResponse.length, // Approximate token count
        ...context,
      },
    })
  } catch (error) {
    console.error('AI Chat error:', error)
    
    // Provide fallback response
    return NextResponse.json({
      message: "I apologize, but I'm experiencing technical difficulties. Please try again in a moment. If the issue persists, consider consulting with a qualified attorney for your legal questions.",
      context: {
        error: true,
        timestamp: new Date().toISOString(),
      },
    }, { status: 200 }) // Return 200 to avoid UI errors
  }
}

export async function GET() {
  return NextResponse.json({ 
    message: 'AI Chat API is running',
    endpoints: {
      chat: 'POST /api/ai/chat'
    }
  })
}
