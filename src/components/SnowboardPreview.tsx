'use client'

import { GenerationState } from '@/types'

interface SnowboardPreviewProps {
  generationState: GenerationState
  onDownloadTop: () => void
  onDownloadBottom: () => void
  onDownloadVideo: () => void
}

export default function SnowboardPreview({ 
  generationState, 
  onDownloadTop, 
  onDownloadBottom, 
  onDownloadVideo 
}: SnowboardPreviewProps) {
  const { 
    isGenerating, 
    error, 
    topImage, 
    bottomImage, 
    videoGenerating, 
    videoUrl, 
    videoError 
  } = generationState

  if (isGenerating) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-8 h-fit">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Generating Your Design</h3>
          <p className="text-gray-600">Creating your custom snowboard design...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-8 h-fit">
        <div className="text-center">
          <div className="text-red-500 text-4xl mb-4">❌</div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Generation Failed</h3>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    )
  }

  if (!topImage && !bottomImage) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-8 h-fit">
        <div className="text-center">
          <div className="text-6xl mb-4">🏂</div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Your Design Awaits</h3>
          <p className="text-gray-600">Fill out the form to generate your custom snowboard design</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 h-fit">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Your Snowboard Design</h2>
      
      {/* Images Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Top Design */}
        <div className="text-center">
          <h3 className="text-lg font-semibold text-gray-700 mb-3">Top Side</h3>
          {topImage ? (
            <div className="space-y-3">
              <img
                src={topImage}
                alt="Snowboard top design"
                className="w-full h-48 object-cover rounded-lg shadow-md"
              />
              <button
                onClick={onDownloadTop}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Download Top Design
              </button>
            </div>
          ) : (
            <div className="w-full h-48 bg-gray-100 rounded-lg flex items-center justify-center">
              <span className="text-gray-500">Generating...</span>
            </div>
          )}
        </div>

        {/* Bottom Design */}
        <div className="text-center">
          <h3 className="text-lg font-semibold text-gray-700 mb-3">Bottom Side</h3>
          {bottomImage ? (
            <div className="space-y-3">
              <img
                src={bottomImage}
                alt="Snowboard bottom design"
                className="w-full h-48 object-cover rounded-lg shadow-md"
              />
              <button
                onClick={onDownloadBottom}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Download Bottom Design
              </button>
            </div>
          ) : (
            <div className="w-full h-48 bg-gray-100 rounded-lg flex items-center justify-center">
              <span className="text-gray-500">Generating...</span>
            </div>
          )}
        </div>
      </div>

      {/* Video Section */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Action Video</h3>
        
        {videoGenerating ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
            <p className="text-gray-600">Generating video...</p>
          </div>
        ) : videoError ? (
          <div className="text-center py-8">
            <div className="text-red-500 text-2xl mb-2">⚠️</div>
            <p className="text-gray-600">Video generation failed: {videoError}</p>
          </div>
        ) : videoUrl ? (
          <div className="space-y-4">
            <video
              src={videoUrl}
              controls
              poster={topImage || undefined}
              className="w-full rounded-lg shadow-md"
            >
              Your browser does not support the video tag.
            </video>
            <div className="flex justify-center">
              <button
                onClick={onDownloadVideo}
                className="bg-green-600 text-white py-2 px-6 rounded-lg hover:bg-green-700 transition-colors"
              >
                Download MP4
              </button>
            </div>
            <p className="text-xs text-gray-500 text-center">
              Auto-generated demo: 3–5s preview showing your custom board in action.
            </p>
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="text-gray-400 text-2xl mb-2">🎬</div>
            <p className="text-gray-600">Video will be generated automatically after images are ready</p>
          </div>
        )}
      </div>
    </div>
  )
}