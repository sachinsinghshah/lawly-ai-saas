import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY || '')
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

interface ContractGenerationRequest {
  templateContent: string
  formData: Record<string, any>
  contractType: string
  templateName: string
}

interface ContractGenerationResponse {
  content: string
  title: string
  metadata: {
    generatedAt: string
    template: string
    wordCount: number
  }
}

export class ContractGenerationService {
  static async generateContract({
    templateContent,
    formData,
    contractType,
    templateName,
  }: ContractGenerationRequest): Promise<ContractGenerationResponse> {
    try {
      // Replace template placeholders with form data
      let processedContent = this.replacePlaceholders(templateContent, formData)

      // Generate AI-enhanced content if needed
      const enhancedContent = await this.enhanceWithAI({
        content: processedContent,
        contractType,
        templateName,
        formData,
      })

      // Generate a title
      const title = this.generateTitle(templateName, formData)

      return {
        content: enhancedContent,
        title,
        metadata: {
          generatedAt: new Date().toISOString(),
          template: templateName,
          wordCount: enhancedContent.split(' ').length,
        },
      }
    } catch (error) {
      console.error('Contract generation failed:', error)
      throw new Error('Failed to generate contract')
    }
  }

  private static replacePlaceholders(
    content: string,
    data: Record<string, any>
  ): string {
    let processedContent = content

    Object.entries(data).forEach(([key, value]) => {
      const placeholder = new RegExp(`{{${key}}}`, 'g')
      let formattedValue = value

      // Format dates
      if (value instanceof Date) {
        formattedValue = value.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })
      }

      // Handle arrays (for multi-select fields)
      if (Array.isArray(value)) {
        formattedValue = value.join(', ')
      }

      // Ensure value is string
      if (typeof formattedValue !== 'string') {
        formattedValue = String(formattedValue)
      }

      processedContent = processedContent.replace(placeholder, formattedValue)
    })

    return processedContent
  }

  private static async enhanceWithAI({
    content,
    contractType,
    templateName,
    formData,
  }: {
    content: string
    contractType: string
    templateName: string
    formData: Record<string, any>
  }): Promise<string> {
    // Check if Google AI API key is available
    if (!process.env.GOOGLE_AI_API_KEY) {
      console.warn('Google AI API key not found, returning content without AI enhancement');
      return content;
    }

    const prompt = this.buildEnhancementPrompt({
      content,
      contractType,
      templateName,
      formData,
    })

    const systemPrompt = `You are a legal document expert specializing in Indian law and international business contracts. 
Your task is to review, enhance, and ensure the legal accuracy of contract documents.

Guidelines:
- Maintain legal accuracy and compliance with Indian laws where applicable
- Ensure clear, professional language
- Add necessary legal clauses if missing
- Maintain the original structure and intent
- Use appropriate legal terminology
- Ensure all placeholder values are properly integrated
- Add governing law clauses appropriate for Indian jurisdiction when relevant
- Include dispute resolution mechanisms
- Ensure compliance with applicable regulations (GDPR, DPDP Act, etc.)

${prompt}`

    const result = await model.generateContent(systemPrompt)
    const response = await result.response
    const text = response.text()

    return text || content
  }

  private static buildEnhancementPrompt({
    content,
    contractType,
    templateName,
    formData,
  }: {
    content: string
    contractType: string
    templateName: string
    formData: Record<string, any>
  }): string {
    return `Please review and enhance this ${contractType} contract (${templateName}).

Contract Content:
${content}

Form Data Context:
${JSON.stringify(formData, null, 2)}

Please:
1. Review the contract for legal accuracy and completeness
2. Ensure all placeholder values are properly integrated
3. Add any missing essential clauses for this type of contract
4. Improve language clarity while maintaining legal precision
5. Ensure compliance with Indian laws where applicable
6. Add appropriate governing law and jurisdiction clauses
7. Include necessary compliance clauses (data protection, etc.)
8. Maintain the overall structure and formatting

Return only the enhanced contract content without any explanations or additional text.`
  }

  private static generateTitle(templateName: string, formData: Record<string, any>): string {
    // Try to create a meaningful title based on the form data
    const parties = []
    
    // Look for common party fields
    const partyFields = [
      'party1_name', 'party2_name', 'company_name', 'client_name', 
      'service_provider', 'employee_name', 'employer_name'
    ]
    
    partyFields.forEach(field => {
      if (formData[field]) {
        parties.push(formData[field])
      }
    })

    if (parties.length > 0) {
      return `${templateName} - ${parties.join(' & ')}`
    }

    // Fallback to template name with timestamp
    const date = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
    
    return `${templateName} - ${date}`
  }

  static validateFormData(fields: Record<string, any>, formData: Record<string, any>): {
    isValid: boolean
    errors: Record<string, string>
  } {
    const errors: Record<string, string> = {}

    Object.entries(fields).forEach(([key, field]) => {
      const value = formData[key]

      // Check required fields
      if (field.required && (!value || (typeof value === 'string' && value.trim() === ''))) {
        errors[key] = `${field.label} is required`
        return
      }

      // Validate email fields
      if (field.type === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(value)) {
          errors[key] = 'Please enter a valid email address'
        }
      }

      // Validate number fields
      if (field.type === 'number' && value) {
        if (isNaN(Number(value))) {
          errors[key] = 'Please enter a valid number'
        }
      }

      // Validate select fields
      if (field.type === 'select' && value && field.options) {
        if (!field.options.includes(value)) {
          errors[key] = 'Please select a valid option'
        }
      }
    })

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    }
  }
}
