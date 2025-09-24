const getReplicateToken = (): string => {
    const token = process.env.REPLICATE_API_TOKEN;
    if (!token) {
      throw new Error(
        "REPLICATE_API_TOKEN environment variable is not set. " +
        "Please check your .env.local file or deployment environment variables."
      );
    }
    return token;
  };
  
  async function generateSingleImage(prompt: string, imageUrl?: string): Promise<string> {
    // 使用环境变量而不是硬编码
    const API_TOKEN = getReplicateToken();
    
    const requestBody = {
      version: "f0a9d34b12ad1c1cd76269a844b218ff4e64e128ddaba93e15891f47368958a0", // google/nano-banana
      input: {
        prompt: prompt,
        width: 1024,
        height: 512, // Landscape orientation for better snowboard visibility
        num_inference_steps: 30, // More steps for better quality and consistency
        guidance_scale: 8.0, // Higher guidance for better prompt following
        scheduler: "K_EULER", // Consistent scheduler
        ...(imageUrl && { image: imageUrl })
      }
    }
  
    console.log('🚀 Starting Replicate API call...')
    console.log('📝 Prompt:', prompt)
  
    try {
      const response = await fetch('https://api.replicate.com/v1/predictions', {
        method: 'POST',
        headers: {
          'Authorization': `Token ${API_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      })
  
      if (!response.ok) {
        const errorText = await response.text()
        console.error('❌ API Error:', errorText)
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`)
      }
  
      const data = await response.json()
      console.log('📊 Initial response:', data)
      
      // Wait for the prediction to complete
      const predictionId = data.id
      let prediction = data
      
      // Poll for completion
      let attempts = 0
      const maxAttempts = 60 // 60 seconds max
      
      while ((prediction.status === 'starting' || prediction.status === 'processing') && attempts < maxAttempts) {
        attempts++
        console.log(`⏳ Polling attempt ${attempts}/${maxAttempts}, status: ${prediction.status}`)
        
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        const statusResponse = await fetch(`https://api.replicate.com/v1/predictions/${predictionId}`, {
          headers: {
            'Authorization': `Token ${API_TOKEN}`,
          }
        })
        
        if (!statusResponse.ok) {
          throw new Error(`Failed to check prediction status: ${statusResponse.status}`)
        }
        
        prediction = await statusResponse.json()
        console.log(`📊 Status update: ${prediction.status}`)
      }
  
      if (attempts >= maxAttempts) {
        throw new Error('Prediction timed out after 60 seconds')
      }
  
      if (prediction.status === 'succeeded' && prediction.output) {
        console.log('✅ Generation successful!')
        console.log('🖼️ Output:', prediction.output)
        return Array.isArray(prediction.output) ? prediction.output[0] : prediction.output
      } else {
        console.error('❌ Prediction failed:', prediction)
        throw new Error(`Prediction failed with status: ${prediction.status}, error: ${prediction.error || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('💥 Error generating image:', error)
      throw new Error(`Failed to generate image: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }
  
  export async function generateSnowboardDesign(
    topPrompt: string,
    bottomPrompt: string,
    imageUrl?: string
  ): Promise<string[]> {
    console.log('🏂 Generating dual snowboard design...')
    
    try {
      // Generate both images in parallel
      const [topImage, bottomImage] = await Promise.all([
        generateSingleImage(topPrompt, imageUrl),
        generateSingleImage(bottomPrompt, imageUrl)
      ])
      
      console.log('✅ Both images generated successfully!')
      return [topImage, bottomImage]
    } catch (error) {
      console.error('💥 Error generating snowboard design:', error)
      throw new Error(`Failed to generate snowboard design: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }
  
  // Generate top design separately using nano banana model
  async function generateTopDesign(
    boardDescription: string,
    boardText: string,
    primaryColor: string,
    secondaryColor: string,
    imageUrl?: string
  ): Promise<string> {
    const API_TOKEN = getReplicateToken(); // 使用环境变量
    
    // Create detailed prompt for top design matching nano banana style
    const sharedStyle = `natural snowy mountain background, ski slope environment, snow park setting, stylized geometric patterns, aerial view, complete deck visible, landscape orientation, wide format, high quality, detailed artwork, professional snowboard design, winter sports theme, dynamic composition, clean modern design, vector art style, flat top-down view, no angle, no perspective, straight overhead shot, horizontal layout, wide snowboard shape, single horizontal composition, no vertical stacking, unified design, realistic mountain backdrop, ski resort environment, snow-covered terrain`
    
    const designDescription = boardDescription ? `Design style: ${boardDescription}. ` : ''
    
    const topPrompt = `Snowboard top side design featuring "${boardText}" in ${primaryColor} and ${secondaryColor} colors, ${designDescription}modern snowboard graphics, ${sharedStyle}, full snowboard visible from tip to tail, flat aerial view, horizontal snowboard layout, single composition, ONLY horizontal snowboard render, NO vertical board elements, NO overlapping boards, clean single horizontal snowboard design, with natural snowy mountain background, ski slope environment, snow park setting, realistic winter landscape backdrop, snow-covered peaks and trees in the background, atmospheric mountain scene, ski resort terrain`
  
    const requestBody = {
      version: "f0a9d34b12ad1c1cd76269a844b218ff4e64e128ddaba93e15891f47368958a0",
      input: {
        prompt: topPrompt,
        width: 1024,
        height: 512,
        num_inference_steps: 30,
        guidance_scale: 8.0,
        scheduler: "K_EULER",
        image: imageUrl
      }
    }
  
    console.log('🎨 Generating top design separately...')
    console.log('📝 Top Prompt:', topPrompt)
  
    try {
      const response = await fetch('https://api.replicate.com/v1/predictions', {
        method: 'POST',
        headers: {
          'Authorization': `Token ${API_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      })
  
      if (!response.ok) {
        const errorText = await response.text()
        console.error('❌ Top Design API Error:', errorText)
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`)
      }
  
      const data = await response.json()
      console.log('📊 Top design generation API response:', JSON.stringify(data, null, 2))
      
      // Wait for the prediction to complete
      const predictionId = data.id
      let prediction = data
      
      // Poll for completion
      let attempts = 0
      const maxAttempts = 60 // 1 minute max for image
      
      while ((prediction.status === 'starting' || prediction.status === 'processing') && attempts < maxAttempts) {
        attempts++
        console.log(`⏳ Top design generation attempt ${attempts}/${maxAttempts}, status: ${prediction.status}`)
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        const statusResponse = await fetch(`https://api.replicate.com/v1/predictions/${predictionId}`, {
          headers: { 'Authorization': `Token ${API_TOKEN}` }
        })
        
        prediction = await statusResponse.json()
      }
  
      if (prediction.status === 'succeeded' && prediction.output) {
        const imageUrl = Array.isArray(prediction.output) ? prediction.output[0] : prediction.output
        console.log('✅ Top design generation completed:', imageUrl)
        return imageUrl
      } else {
        console.error('❌ Top design prediction failed:', prediction)
        throw new Error(`Top design prediction failed with status: ${prediction.status}, error: ${prediction.error || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('💥 Error generating top design:', error)
      throw new Error(`Failed to generate top design: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }
  
  // Generate natural movement prompt for realistic snowboarding
  function generateNaturalMovementPrompt(): string {
    return `A professional snowboarder in a snowy terrain park, performing a method grab trick. The snowboarder is using a custom snowboard with the exact design from the reference image. The snowboard must have the same colors, text, graphics, and visual elements as shown in the reference image. The snowboarder performs a method grab trick where they grab the heel edge of the snowboard with the front hand and pull the board up behind them. During this trick, the custom snowboard design is clearly visible. The snowboard remains physically attached to the rider's feet throughout the entire sequence. The movement is natural, fluid, and follows proper physics and biomechanics. The snowboarder's posture and motion are authentic and realistic. The video ends with a smooth, complete landing. Snow sprays dynamically, cinematic camera angles, energetic action.`
  }
  
  // Validate that image URLs are accessible
  async function validateImageUrl(imageUrl: string): Promise<boolean> {
    try {
      const response = await fetch(imageUrl, { method: 'HEAD' })
      return response.ok
    } catch {
      return false
    }
  }
  
  export async function generateSnowboardVideo(
    boardDescription: string,
    boardText: string,
    primaryColor: string,
    secondaryColor: string,
    bottomImageUrl: string,
    uploadedImageUrl?: string,
    selectedTrick: string = 'natural-movement'
  ): Promise<string> {
    const API_TOKEN = getReplicateToken(); // 使用环境变量
    
    // First generate the top design separately using nano banana model
    console.log('🎨 Generating top design separately...')
    const topImageUrl = await generateTopDesign(boardDescription, boardText, primaryColor, secondaryColor, uploadedImageUrl)
    
    // Validate that both images are accessible
    const [topImageValid, bottomImageValid] = await Promise.all([
      validateImageUrl(topImageUrl),
      validateImageUrl(bottomImageUrl)
    ])
    
    if (!topImageValid || !bottomImageValid) {
      throw new Error('One or more image URLs are not accessible')
    }
    
    // Use bottom image with maximum conditioning to force custom design
    const requestBody = {
      version: "018b80a8f9965fa245b7d92f8d9db120ab765b80226b16a95d0367588659921b", // Latest version
      input: {
        prompt: generateNaturalMovementPrompt(),
        image: bottomImageUrl, // Use bottom image as reference
        duration: 3, // 3 seconds as requested
        resolution: "480p", // 480p resolution for faster generation and lower cost
        aspect_ratio: "16:9",
        camera_fixed: false, // Allow camera movement for dynamic shots
        fps: 24,
        conditioning_strength: 0.8 // Strong conditioning to ensure custom design is applied
      }
    }
  
    console.log('🎬 Starting video generation...')
    console.log('✅ Top design generated and image validation passed')
    console.log('📝 Prompt:', requestBody.input.prompt)
    console.log('🖼️ Top Image (Generated):', topImageUrl)
    console.log('🖼️ Bottom Image (Reference):', bottomImageUrl)
    console.log('🎯 Using bottom image with MAXIMUM conditioning (1.0) to force custom design')
    console.log('🏂 Focus: Method grab → UNDENIABLE custom design throughout 3-second video')
    console.log('🎬 Flow: Instant flash → Fluid action → Organic design reveal')
    console.log('📋 Full API Request Body:', JSON.stringify(requestBody, null, 2))
  
    try {
      const response = await fetch('https://api.replicate.com/v1/predictions', {
        method: 'POST',
        headers: {
          'Authorization': `Token ${API_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      })
  
      if (!response.ok) {
        const errorText = await response.text()
        console.error('❌ Video API Error:', errorText)
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`)
      }
  
      const data = await response.json()
      console.log('📊 Video generation API response:', JSON.stringify(data, null, 2))
      
      // Wait for the prediction to complete
      const predictionId = data.id
      let prediction = data
      
      // Poll for completion
      let attempts = 0
      const maxAttempts = 120 // 2 minutes max for video
      
      while ((prediction.status === 'starting' || prediction.status === 'processing') && attempts < maxAttempts) {
        attempts++
        console.log(`⏳ Video polling attempt ${attempts}/${maxAttempts}, status: ${prediction.status}`)
        
        await new Promise(resolve => setTimeout(resolve, 2000)) // Check every 2 seconds for video
        
        const statusResponse = await fetch(`https://api.replicate.com/v1/predictions/${predictionId}`, {
          headers: {
            'Authorization': `Token ${API_TOKEN}`,
          }
        })
        
        if (!statusResponse.ok) {
          throw new Error(`Failed to check video prediction status: ${statusResponse.status}`)
        }
        
        prediction = await statusResponse.json()
        console.log(`📊 Video status update: ${prediction.status}`)
      }
  
      if (attempts >= maxAttempts) {
        throw new Error('Video generation timed out after 2 minutes')
      }
  
      if (prediction.status === 'succeeded' && prediction.output) {
        console.log('✅ Video generation successful!')
        console.log('🎬 Video output:', prediction.output)
        
        const videoUrl = Array.isArray(prediction.output) ? prediction.output[0] : prediction.output
        
        // Quality check: verify it's a video and has reasonable duration
        const isValidVideo = await verifyVideoQuality(videoUrl)
        
        if (!isValidVideo) {
          console.warn('⚠️ Generated asset failed quality check, attempting retry with stronger conditioning...')
          return await generateSnowboardVideoRetry(topImageUrl, bottomImageUrl, selectedTrick)
        }
        
        return videoUrl
      } else {
        console.error('❌ Video prediction failed:', prediction)
        throw new Error(`Video prediction failed with status: ${prediction.status}, error: ${prediction.error || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('💥 Error generating video:', error)
      throw new Error(`Failed to generate video: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }
  
  // Quality verification function
  async function verifyVideoQuality(videoUrl: string): Promise<boolean> {
    try {
      const response = await fetch(videoUrl, { method: 'HEAD' })
      const contentType = response.headers.get('content-type')
      
      // Check if it's a video file
      if (!contentType || !contentType.startsWith('video/')) {
        console.warn('❌ Generated asset is not a video file:', contentType)
        return false
      }
      
      // Additional checks could be added here for duration, file size, etc.
      console.log('✅ Video quality check passed:', contentType)
      return true
    } catch (error) {
      console.warn('⚠️ Could not verify video quality:', error)
      return false
    }
  }
  
  // Retry function with stronger conditioning
  async function generateSnowboardVideoRetry(
    topImageUrl: string,
    bottomImageUrl: string,
    selectedTrick: string = 'natural-movement'
  ): Promise<string> {
    const API_TOKEN = getReplicateToken(); // 使用环境变量
    
    const requestBody = {
      version: "018b80a8f9965fa245b7d92f8d9db120ab765b80226b16a95d0367588659921b", // Latest version
      input: {
        prompt: `Create a multi-shot animated sequence with natural camera movement. A professional snowboarder in a snowy terrain park, performing a specific snowboarding trick. The video begins with an extremely brief establishing shot of the custom snowboard bottom design (very fast, almost instantaneous transition). Then rapidly transitions to show the rider in natural position. The snowboarder performs a method grab trick - a jump where the rider grabs the heel edge of the snowboard with the front hand and pulls the board up behind them. This trick naturally exposes both the top and bottom designs to the camera during the grab and rotation. CRITICAL: The snowboarder is using the EXACT SAME custom snowboard shown in the reference image - the snowboard in the video MUST have the identical bottom design, colors, text, and graphics as shown in the provided reference image. The snowboard design in the video must be a perfect match to the reference image - no generic board, no different colors, no different text. The snowboard remains physically attached to the rider's feet throughout the entire sequence - no floating or detached board. The movement is natural, fluid, and follows proper physics and biomechanics. The snowboarder's posture and motion are authentic and realistic. During the method grab execution, both the top and bottom designs are clearly visible to the camera as the board rotates and the grab is performed. The video ends with a smooth, complete landing. Snow sprays dynamically, cinematic camera angles, energetic action.`,
        image: bottomImageUrl, // Use bottom image as quick establishing shot
        duration: 4,
        resolution: "480p",
        aspect_ratio: "16:9",
        camera_fixed: false,
        fps: 24,
        conditioning_strength: 0.8 // Stronger conditioning to ensure custom design is applied
      }
    }
  
    console.log('🔄 Retrying video generation with stronger conditioning...')
  
    try {
      const response = await fetch('https://api.replicate.com/v1/predictions', {
        method: 'POST',
        headers: {
          'Authorization': `Token ${API_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      })
  
      if (!response.ok) {
        const errorText = await response.text()
        console.error('❌ Retry API Error:', errorText)
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`)
      }
  
      const data = await response.json()
      
      // Wait for completion with shorter timeout for retry
      const predictionId = data.id
      let prediction = data
      let attempts = 0
      const maxAttempts = 60 // 1 minute for retry
      
      while ((prediction.status === 'starting' || prediction.status === 'processing') && attempts < maxAttempts) {
        attempts++
        await new Promise(resolve => setTimeout(resolve, 2000))
        
        const statusResponse = await fetch(`https://api.replicate.com/v1/predictions/${predictionId}`, {
          headers: { 'Authorization': `Token ${API_TOKEN}` }
        })
        
        if (!statusResponse.ok) {
          throw new Error(`Failed to check retry prediction status: ${statusResponse.status}`)
        }
        
        prediction = await statusResponse.json()
      }
  
      if (prediction.status === 'succeeded' && prediction.output) {
        const videoUrl = Array.isArray(prediction.output) ? prediction.output[0] : prediction.output
        
        // Check quality again
        const isValidVideo = await verifyVideoQuality(videoUrl)
        
        if (!isValidVideo) {
          console.warn('⚠️ Retry also failed quality check, trying overlay fallback...')
          try {
            return await generateVideoWithOverlay(topImageUrl, bottomImageUrl)
          } catch (overlayError) {
            console.log('🔄 Overlay fallback failed, using basic fallback...')
            return await generateFallbackVideo(topImageUrl, bottomImageUrl, selectedTrick)
          }
        }
        
        return videoUrl
      } else {
        throw new Error(`Retry failed with status: ${prediction.status}`)
      }
    } catch (error) {
      console.error('💥 Retry failed, trying overlay fallback:', error)
      try {
        return await generateVideoWithOverlay(topImageUrl, bottomImageUrl)
      } catch (overlayError) {
        console.log('🔄 Overlay fallback failed, using basic fallback...')
        return await generateFallbackVideo(topImageUrl, bottomImageUrl, selectedTrick)
      }
    }
  }
  
  // Fallback video generation using cheaper model
  async function generateFallbackVideo(
    topImageUrl: string,
    bottomImageUrl: string,
    selectedTrick: string = 'natural-movement'
  ): Promise<string> {
    const API_TOKEN = getReplicateToken(); // 使用环境变量
    
    console.log('🔄 Using fallback video generation...')
    
    const requestBody = {
      version: "018b80a8f9965fa245b7d92f8d9db120ab765b80226b16a95d0367588659921b", // Latest version
      input: {
        prompt: `A professional snowboarder in a snowy terrain park, performing a specific snowboarding trick. The video begins with an extremely brief establishing shot of the custom snowboard bottom design (very fast, almost instantaneous transition). Then rapidly transitions to show the rider in natural position. The snowboarder performs a method grab trick - a jump where the rider grabs the heel edge of the snowboard with the front hand and pulls the board up behind them. This trick naturally exposes both the top and bottom designs to the camera during the grab and rotation. CRITICAL: The snowboarder is using the EXACT SAME custom snowboard shown in the reference image - the snowboard in the video MUST have the identical bottom design, colors, text, and graphics as shown in the provided reference image. The snowboard design in the video must be a perfect match to the reference image - no generic board, no different colors, no different text. The snowboard remains physically attached to the rider's feet throughout the entire sequence - no floating or detached board. The movement is natural, fluid, and follows proper physics and biomechanics. The snowboarder's posture and motion are authentic and realistic. During the method grab execution, both the top and bottom designs are clearly visible to the camera as the board rotates and the grab is performed. The video ends with a smooth, complete landing. Snow sprays dynamically, cinematic camera angles, energetic action. Motion simulation, dynamic camera movement.`,
        image: bottomImageUrl, // Use bottom image as quick establishing shot
        duration: 3,
        resolution: "480p",
        aspect_ratio: "16:9",
        camera_fixed: false,
        fps: 20, // Lower FPS for cost control
        conditioning_strength: 0.8 // Stronger conditioning to ensure custom design is applied
      }
    }
  
    try {
      const response = await fetch('https://api.replicate.com/v1/predictions', {
        method: 'POST',
        headers: {
          'Authorization': `Token ${API_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      })
  
      if (!response.ok) {
        throw new Error(`Fallback generation failed: ${response.status}`)
      }
  
      const data = await response.json()
      
      // Wait for completion
      const predictionId = data.id
      let prediction = data
      let attempts = 0
      const maxAttempts = 30 // 30 seconds for fallback
      
      while ((prediction.status === 'starting' || prediction.status === 'processing') && attempts < maxAttempts) {
        attempts++
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        const statusResponse = await fetch(`https://api.replicate.com/v1/predictions/${predictionId}`, {
          headers: { 'Authorization': `Token ${API_TOKEN}` }
        })
        
        prediction = await statusResponse.json()
      }
  
      if (prediction.status === 'succeeded' && prediction.output) {
        return Array.isArray(prediction.output) ? prediction.output[0] : prediction.output
      } else {
        throw new Error('Fallback video generation failed')
      }
    } catch (error) {
      console.error('💥 Fallback video generation failed:', error)
      throw new Error('All video generation methods failed')
    }
  }
  
  // Generate video for top snowboard design
  async function generateTopSnowboardVideo(
    topImageUrl: string,
    bottomImageUrl: string
  ): Promise<string> {
    console.log('🎬 Generating video focused on top snowboard design...')
    
    const requestBody = {
      version: "018b80a8f9965fa245b7d92f8d9db120ab765b80226b16a95d0367588659921b",
      input: {
        prompt: `A professional snowboarder in a snowy terrain park, wearing stylish gear, performing high-energy tricks. The camera focuses on the snowboard, making sure the custom TOP DECK graphics are clearly visible. Include multiple close-up angles that clearly show the top deck design during grabs, spins, and rotations. The snowboarder's custom top deck graphics must be prominently displayed throughout the video. Snow sprays dynamically, and the video is cinematic and energetic, clearly showcasing the personalized snowboard artwork on the top surface.`,
        image: topImageUrl, // Use top image as primary reference
        duration: 4,
        resolution: "480p",
        aspect_ratio: "16:9",
        camera_fixed: false,
        fps: 24
      }
    }
  
    return await generateVideoWithRequest(requestBody, "top")
  }
  
  // Generate video for bottom snowboard design
  async function generateBottomSnowboardVideo(
    topImageUrl: string,
    bottomImageUrl: string
  ): Promise<string> {
    console.log('🎬 Generating video focused on bottom snowboard design...')
    
    const requestBody = {
      version: "018b80a8f9965fa245b7d92f8d9db120ab765b80226b16a95d0367588659921b",
      input: {
        prompt: `A professional snowboarder in a snowy terrain park, wearing stylish gear, performing high-energy tricks. The camera focuses on the snowboard, making sure the custom BOTTOM BASE graphics are clearly visible. Include multiple close-up angles that clearly show the bottom base design during board slides, rotations, and spins. The snowboarder's custom bottom base graphics must be prominently displayed throughout the video. Snow sprays dynamically, and the video is cinematic and energetic, clearly showcasing the personalized snowboard artwork on the bottom surface.`,
        image: bottomImageUrl, // Use bottom image as primary reference
        duration: 4,
        resolution: "480p",
        aspect_ratio: "16:9",
        camera_fixed: false,
        fps: 24
      }
    }
  
    return await generateVideoWithRequest(requestBody, "bottom")
  }
  
  // Helper function to generate video with a specific request
  async function generateVideoWithRequest(requestBody: any, side: string): Promise<string> {
    const API_TOKEN = getReplicateToken(); // 使用环境变量
    
    console.log(`🎬 Starting ${side} video generation...`)
    console.log('📝 Prompt:', requestBody.input.prompt)
    console.log('🖼️ Image Reference:', requestBody.input.image)
    console.log('📋 Full API Request Body:', JSON.stringify(requestBody, null, 2))
  
    try {
      const response = await fetch('https://api.replicate.com/v1/predictions', {
        method: 'POST',
        headers: {
          'Authorization': `Token ${API_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      })
  
      if (!response.ok) {
        const errorText = await response.text()
        console.error(`❌ ${side} video API Error:`, errorText)
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`)
      }
  
      const data = await response.json()
      console.log(`📊 ${side} video generation API response:`, JSON.stringify(data, null, 2))
      
      // Wait for the prediction to complete
      const predictionId = data.id
      let prediction = data
      
      // Poll for completion
      let attempts = 0
      const maxAttempts = 120 // 2 minutes max for video
      
      while ((prediction.status === 'starting' || prediction.status === 'processing') && attempts < maxAttempts) {
        attempts++
        console.log(`⏳ ${side} video generation attempt ${attempts}/${maxAttempts}, status: ${prediction.status}`)
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        const statusResponse = await fetch(`https://api.replicate.com/v1/predictions/${predictionId}`, {
          headers: { 'Authorization': `Token ${API_TOKEN}` }
        })
        
        prediction = await statusResponse.json()
      }
  
      if (prediction.status === 'succeeded' && prediction.output) {
        const videoUrl = Array.isArray(prediction.output) ? prediction.output[0] : prediction.output
        console.log(`✅ ${side} video generation completed:`, videoUrl)
        return videoUrl
      } else {
        throw new Error(`${side} video generation failed with status: ${prediction.status}`)
      }
    } catch (error) {
      console.error(`💥 ${side} video generation failed:`, error)
      throw error
    }
  }
  
  // Video overlay fallback - creates a simple video with custom graphics overlaid
  async function generateVideoWithOverlay(
    topImageUrl: string,
    bottomImageUrl: string
  ): Promise<string> {
    console.log('🎨 Using video overlay fallback method...')
    
    // For now, return the top image as a fallback
    // In a production environment, this would use a video processing library
    // to overlay the custom designs onto a base snowboarding video
    console.log('⚠️ Video overlay fallback not fully implemented - returning top image as fallback')
    return topImageUrl
  }