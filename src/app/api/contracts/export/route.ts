import { NextRequest, NextResponse } from 'next/server'
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib'
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx'
import { createClient } from '@/lib/supabase/server'

interface ContractData {
  id?: string
  title: string
  content: string
  type: string
  status: 'draft' | 'generated' | 'reviewed' | 'finalized'
  metadata?: {
    generatedAt: string
    template: string
    wordCount: number
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { contract, format }: { contract: ContractData; format: 'pdf' | 'docx' } = await request.json()

    if (!contract || !format) {
      return NextResponse.json({ error: 'Contract data and format are required' }, { status: 400 })
    }

    if (format === 'pdf') {
      try {
        const pdfBytes = await generatePDF(contract)
        
        return new NextResponse(pdfBytes, {
          headers: {
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="${contract.title || 'contract'}.pdf"`,
            'Content-Length': pdfBytes.length.toString(),
          },
        })
      } catch (pdfError) {
        console.error('PDF export error:', pdfError)
        return NextResponse.json({ 
          error: 'Failed to generate PDF. The content might be too complex or contain invalid characters.',
          details: pdfError instanceof Error ? pdfError.message : 'Unknown error'
        }, { status: 500 })
      }
    } else if (format === 'docx') {
      const docxBytes = await generateDOCX(contract)
      
      return new NextResponse(docxBytes, {
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'Content-Disposition': `attachment; filename="${contract.title}.docx"`,
        },
      })
    } else {
      return NextResponse.json({ error: 'Invalid format. Use "pdf" or "docx"' }, { status: 400 })
    }
  } catch (error) {
    console.error('Export error:', error)
    return NextResponse.json({ error: 'Failed to export contract' }, { status: 500 })
  }
}

async function generatePDF(contract: ContractData): Promise<Uint8Array> {
  try {
    const pdfDoc = await PDFDocument.create()
    const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman)
    const timesRomanBoldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold)
    
    let page = pdfDoc.addPage([595.28, 841.89]) // A4 size
    const { width, height } = page.getSize()
    const margin = 72 // 1 inch margins
    const maxWidth = width - (margin * 2)
    let currentY = height - margin

    // Helper function to add new page
    const addNewPage = () => {
      page = pdfDoc.addPage([595.28, 841.89])
      currentY = height - margin
      return page
    }

    // Helper function to draw text with word wrapping
    const drawWrappedText = (text: string, fontSize: number, font: any, options: any = {}) => {
      const words = text.split(' ')
      let currentLine = ''
      const lineHeight = fontSize * 1.4
      
      for (const word of words) {
        const testLine = currentLine + (currentLine ? ' ' : '') + word
        const textWidth = font.widthOfTextAtSize(testLine, fontSize)
        
        if (textWidth > maxWidth && currentLine !== '') {
          // Draw current line
          page.drawText(currentLine, {
            x: margin,
            y: currentY,
            size: fontSize,
            font: font,
            color: options.color || rgb(0, 0, 0),
          })
          currentY -= lineHeight
          currentLine = word
          
          // Check if we need a new page
          if (currentY < margin + 50) {
            addNewPage()
          }
        } else {
          currentLine = testLine
        }
      }
      
      // Draw remaining text
      if (currentLine.trim()) {
        page.drawText(currentLine, {
          x: margin,
          y: currentY,
          size: fontSize,
          font: font,
          color: options.color || rgb(0, 0, 0),
        })
        currentY -= lineHeight
      }
      
      return currentY
    }

    // Title - Centered and Bold
    const title = (contract.title || 'Untitled Contract').toUpperCase()
    const titleWidth = timesRomanBoldFont.widthOfTextAtSize(title, 16)
    page.drawText(title, {
      x: (width - titleWidth) / 2,
      y: currentY,
      size: 16,
      font: timesRomanBoldFont,
      color: rgb(0, 0, 0),
    })
    currentY -= 50

    // Process content with proper legal document formatting
    const content = contract.content || 'No content available'
    const sections = content.split(/\n\n+/).filter(section => section.trim().length > 0)
    
    for (const section of sections) {
      const trimmedSection = section.trim()
      
      // Check if section needs a new page
      if (currentY < margin + 100) {
        addNewPage()
      }
      
      // Detect if this is a section heading (all caps or starts with certain patterns)
      const isHeading = /^[A-Z\s"']+$/.test(trimmedSection) && trimmedSection.length < 100 ||
                       /^(Purpose|Confidential Information|Exceptions|Nonuse|Maintenance|Term|Governing Law)/i.test(trimmedSection)
      
      if (isHeading) {
        // Section heading - bold and spaced
        currentY -= 10 // Extra spacing before heading
        drawWrappedText(trimmedSection, 12, timesRomanBoldFont)
        currentY -= 10 // Extra spacing after heading
      } else {
        // Regular content - justified text
        drawWrappedText(trimmedSection, 11, timesRomanFont)
        currentY -= 15 // Paragraph spacing
      }
      
      // Check if we need a new page after each section
      if (currentY < margin + 50) {
        addNewPage()
      }
    }

    // Add footer with page numbers
    const pageCount = pdfDoc.getPageCount()
    for (let i = 0; i < pageCount; i++) {
      const currentPage = pdfDoc.getPage(i)
      const pageNumber = `Page ${i + 1} of ${pageCount}`
      const pageNumberWidth = timesRomanFont.widthOfTextAtSize(pageNumber, 10)
      
      currentPage.drawText(pageNumber, {
        x: width - margin - pageNumberWidth,
        y: 30,
        size: 10,
        font: timesRomanFont,
        color: rgb(0.5, 0.5, 0.5),
      })
      
      // Add generation timestamp
      const timestamp = `Generated: ${new Date().toLocaleDateString()}`
      currentPage.drawText(timestamp, {
        x: margin,
        y: 30,
        size: 10,
        font: timesRomanFont,
        color: rgb(0.5, 0.5, 0.5),
      })
    }

    const pdfBytes = await pdfDoc.save()
    return pdfBytes
  } catch (error) {
    console.error('PDF generation error:', error)
    
    // Create a simple fallback PDF
    const fallbackDoc = await PDFDocument.create()
    const fallbackFont = await fallbackDoc.embedFont(StandardFonts.Helvetica)
    const fallbackPage = fallbackDoc.addPage()
    
    fallbackPage.drawText('PDF Generation Error', {
      x: 50,
      y: 750,
      size: 16,
      font: fallbackFont,
      color: rgb(0, 0, 0),
    })
    
    fallbackPage.drawText('There was an error generating the PDF.', {
      x: 50,
      y: 720,
      size: 12,
      font: fallbackFont,
      color: rgb(0, 0, 0),
    })
    
    fallbackPage.drawText('Please try downloading as DOCX instead.', {
      x: 50,
      y: 700,
      size: 12,
      font: fallbackFont,
      color: rgb(0, 0, 0),
    })
    
    return await fallbackDoc.save()
  }
}

async function generateDOCX(contract: ContractData): Promise<Buffer> {
  const content = contract.content || 'No content available'
  const sections = content.split(/\n\n+/).filter(section => section.trim().length > 0)
  
  const children = []
  
  // Title - Centered, Bold, Large
  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: (contract.title || 'Untitled Contract').toUpperCase(),
          bold: true,
          size: 32, // 16pt
        }),
      ],
      alignment: 'center',
      spacing: {
        after: 400, // Space after title
      },
    })
  )
  
  // Process each section
  for (const section of sections) {
    const trimmedSection = section.trim()
    
    // Detect if this is a section heading
    const isHeading = /^[A-Z\s"']+$/.test(trimmedSection) && trimmedSection.length < 100 ||
                     /^(Purpose|Confidential Information|Exceptions|Nonuse|Maintenance|Term|Governing Law)/i.test(trimmedSection)
    
    if (isHeading) {
      // Section heading
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: trimmedSection,
              bold: true,
              size: 24, // 12pt
            }),
          ],
          spacing: {
            before: 240, // Space before heading
            after: 120,  // Space after heading
          },
        })
      )
    } else {
      // Regular paragraph
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: trimmedSection,
              size: 22, // 11pt
            }),
          ],
          spacing: {
            after: 200, // Space after paragraph
            line: 276,  // 1.15 line spacing
          },
          indent: {
            firstLine: 0,
          },
          alignment: 'justify',
        })
      )
    }
  }
  
  // Add footer with generation info
  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: '',
          size: 20,
        }),
      ],
      spacing: {
        before: 400,
      },
    })
  )

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1440,    // 1 inch
              right: 1440,  // 1 inch  
              bottom: 1440, // 1 inch
              left: 1440,   // 1 inch
            },
          },
        },
        headers: {
          default: {
            options: {},
            children: [],
          },
        },
        footers: {
          default: {
            options: {},
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: `Generated: ${new Date().toLocaleDateString()}`,
                    size: 18,
                    color: '666666',
                  }),
                ],
                alignment: 'left',
              }),
            ],
          },
        },
        children: children,
      },
    ],
    styles: {
      paragraphStyles: [
        {
          id: 'Normal',
          name: 'Normal',
          basedOn: 'Normal',
          next: 'Normal',
          quickFormat: true,
          paragraph: {
            spacing: {
              line: 276, // 1.15 line spacing
            },
          },
          run: {
            font: 'Times New Roman',
            size: 22, // 11pt
          },
        },
      ],
    },
  })

  return await Packer.toBuffer(doc)
}
