import { NextRequest, NextResponse } from 'next/server'
import { generateSnowboardDesign } from '@/lib/replicate'

// Function to select natural movement (no forced tricks)
function selectNaturalMovement(): string {
  return 'natural-movement'
}

export async function POST(request: NextRequest) {
  try {
    const { boardDescription, boardText, primaryColor, secondaryColor, imageUrl } = await request.json()

    if (!boardText) {
      return NextResponse.json({ error: 'Board text is required' }, { status: 400 })
    }

    // Use natural movement for the video (no forced tricks)
    const selectedTrick = selectNaturalMovement()

    // Create detailed prompts for snowboard design (top and bottom)
    // Shared style elements with natural mountain backgrounds and horizontal-only layout
    const sharedStyle = `natural snowy mountain background, ski slope environment, snow park setting, stylized geometric patterns, aerial view, complete deck visible, landscape orientation, wide format, high quality, detailed artwork, professional snowboard design, winter sports theme, dynamic composition, clean modern design, vector art style, flat top-down view, no angle, no perspective, straight overhead shot, horizontal layout, wide snowboard shape, single horizontal composition, no vertical stacking, unified design, realistic mountain backdrop, ski resort environment, snow-covered terrain`
    
    // Build the design description part
    const designDescription = boardDescription ? `Design style: ${boardDescription}. ` : ''
    
    const topPrompt = `Snowboard top side design featuring "${boardText}" in ${primaryColor} and ${secondaryColor} colors, ${designDescription}modern snowboard graphics, ${sharedStyle}, full snowboard visible from tip to tail, flat aerial view, horizontal snowboard layout, single composition, ONLY horizontal snowboard render, NO vertical board elements, NO overlapping boards, clean single horizontal snowboard design, with natural snowy mountain background, ski slope environment, snow park setting, realistic winter landscape backdrop, snow-covered peaks and trees in the background, atmospheric mountain scene, ski resort terrain`
    
    const bottomPrompt = `Snowboard bottom side design featuring "${boardText}" in ${primaryColor} and ${secondaryColor} colors, ${designDescription}modern snowboard graphics, ${sharedStyle}, full snowboard visible from tip to tail, flat aerial view, same perspective as top design, no angled shot, straight overhead view, horizontal snowboard layout, landscape format, wide horizontal design, single horizontal composition, no vertical elements, unified horizontal layout, same format as top design, ONLY horizontal snowboard render, NO vertical board elements, NO cross-shaped layout, clean single horizontal snowboard design, natural snowy mountain background, ski slope environment, snow park setting, realistic winter landscape backdrop, ski resort terrain`

    // Call the Replicate API for both sides
    const [topImageUrl, bottomImageUrl] = await generateSnowboardDesign(topPrompt, bottomPrompt, imageUrl)

    return NextResponse.json({ 
      success: true, 
      topImageUrl: topImageUrl,
      bottomImageUrl: bottomImageUrl,
      selectedTrick: selectedTrick
    })

  } catch (error) {
    console.error('Error generating snowboard design:', error)
    return NextResponse.json(
      { error: 'Failed to generate snowboard design' },
      { status: 500 }
    )
  }
}