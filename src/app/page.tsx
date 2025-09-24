'use client'

import { useState } from 'react'
import SnowboardForm from '@/components/SnowboardForm'
import SnowboardPreview from '@/components/SnowboardPreview'
import { DesignFormData, GenerationState } from '@/types'

export default function Home() {
  const [generationState, setGenerationState] = useState<GenerationState>({
    isGenerating: false,
    error: null,
    topImage: null,
    bottomImage: null,
    videoGenerating: false,
    videoUrl: null,
    videoError: null,
  })

  const handleGenerate = async (formData: DesignFormData) => {
    setGenerationState({
      isGenerating: true,
      error: null,
      topImage: null,
      bottomImage: null,
      videoGenerating: false,
      videoUrl: null,
      videoError: null,
    })

    try {
      // Convert uploaded image to base64 if provided
      let imageUrl = undefined
      if (formData.uploadedImage) {
        const reader = new FileReader()
        imageUrl = await new Promise<string>((resolve) => {
          reader.onload = () => resolve(reader.result as string)
          reader.readAsDataURL(formData.uploadedImage!)
        })
      }

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          boardDescription: formData.boardDescription,
          boardText: formData.boardText,
          primaryColor: formData.primaryColor,
          secondaryColor: formData.secondaryColor,
          imageUrl,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate design')
      }
      
      setGenerationState({
        isGenerating: false,
        error: null,
        topImage: data.topImageUrl,
        bottomImage: data.bottomImageUrl,
        videoGenerating: false,
        videoUrl: null,
        videoError: null,
      })

      // Automatically trigger video generation after images are ready
      generateVideo(formData, data.bottomImageUrl, data.selectedTrick)
    } catch (error) {
      setGenerationState({
        isGenerating: false,
        error: error instanceof Error ? error.message : 'Failed to generate snowboard design. Please try again.',
        topImage: null,
        bottomImage: null,
        videoGenerating: false,
        videoUrl: null,
        videoError: null,
      })
    }
  }

  const handleDownloadTop = () => {
    if (generationState.topImage) {
      const link = document.createElement('a')
      link.href = generationState.topImage
      link.download = 'snowboard-top-design.png'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  const handleDownloadBottom = () => {
    if (generationState.bottomImage) {
      const link = document.createElement('a')
      link.href = generationState.bottomImage
      link.download = 'snowboard-bottom-design.png'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  const generateVideo = async (formData: DesignFormData, bottomImageUrl: string, selectedTrick: string) => {
    setGenerationState(prev => ({
      ...prev,
      videoGenerating: true,
      videoError: null,
    }))

    try {
      // Convert uploaded image to base64 URL if present
      let uploadedImageUrl = undefined
      if (formData.uploadedImage) {
        const base64 = await new Promise<string>((resolve) => {
          const reader = new FileReader()
          reader.onload = () => resolve(reader.result as string)
          reader.readAsDataURL(formData.uploadedImage!)
        })
        uploadedImageUrl = base64
      }

      const response = await fetch('/api/generate-video', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          boardDescription: formData.boardDescription,
          boardText: formData.boardText,
          primaryColor: formData.primaryColor,
          secondaryColor: formData.secondaryColor,
          bottomImageUrl,
          uploadedImageUrl,
          selectedTrick,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate video')
      }

      setGenerationState(prev => ({
        ...prev,
        videoGenerating: false,
        videoUrl: data.videoUrl,
        videoError: null,
      }))
    } catch (error) {
      setGenerationState(prev => ({
        ...prev,
        videoGenerating: false,
        videoError: error instanceof Error ? error.message : 'Failed to generate video',
      }))
    }
  }

  const handleDownloadVideo = () => {
    if (generationState.videoUrl) {
      const link = document.createElement('a')
      link.href = generationState.videoUrl
      link.download = 'snowboard-video.mp4'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-800 mb-4">
            🏂 Snowboard Customizer
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Create your perfect snowboard design with AI. Upload your image, choose colors, 
            and generate a unique snowboard graphic in seconds.
          </p>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Panel - Form */}
          <div className="order-2 lg:order-1">
            <SnowboardForm 
              onSubmit={handleGenerate}
              isGenerating={generationState.isGenerating}
            />
          </div>

          {/* Right Panel - Preview */}
          <div className="order-1 lg:order-2">
            <SnowboardPreview 
              generationState={generationState}
              onDownloadTop={handleDownloadTop}
              onDownloadBottom={handleDownloadBottom}
              onDownloadVideo={handleDownloadVideo}
            />
          </div>
        </div>

        {/* Features Section */}
        <div className="mt-16 grid md:grid-cols-3 gap-8">
          <div className="text-center p-6 bg-white rounded-xl shadow-lg">
            <div className="text-4xl mb-4">🎨</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">AI-Powered Design</h3>
            <p className="text-gray-600">
              Advanced AI generates unique snowboard graphics based on your preferences
            </p>
          </div>
          <div className="text-center p-6 bg-white rounded-xl shadow-lg">
            <div className="text-4xl mb-4">⚡</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Fast Generation</h3>
            <p className="text-gray-600">
              Get your custom design in under a minute with our optimized AI models
            </p>
          </div>
          <div className="text-center p-6 bg-white rounded-xl shadow-lg">
            <div className="text-4xl mb-4">📱</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Easy Download</h3>
            <p className="text-gray-600">
              Download high-quality images ready for printing or sharing
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}