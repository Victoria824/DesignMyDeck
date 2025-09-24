import { NextRequest, NextResponse } from 'next/server'
import { generateSnowboardVideo } from '@/lib/replicate'

export async function POST(request: NextRequest) {
  try {
    const { boardDescription, boardText, primaryColor, secondaryColor, bottomImageUrl, uploadedImageUrl, selectedTrick } = await request.json()

    if (!boardDescription || !boardText || !primaryColor || !secondaryColor || !bottomImageUrl) {
      return NextResponse.json({ error: 'All required parameters are needed' }, { status: 400 })
    }

    // Generate video with the new two-step approach
    const videoUrl = await generateSnowboardVideo(
      boardDescription, 
      boardText, 
      primaryColor, 
      secondaryColor, 
      bottomImageUrl, 
      uploadedImageUrl, 
      selectedTrick || 'natural-movement'
    )

    return NextResponse.json({ 
      success: true, 
      videoUrl: videoUrl 
    })

  } catch (error) {
    console.error('Error generating video:', error)
    return NextResponse.json(
      { error: 'Failed to generate video' },
      { status: 500 }
    )
  }
}