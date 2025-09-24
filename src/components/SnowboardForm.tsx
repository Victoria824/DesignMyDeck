'use client'

import { useState, useEffect } from 'react'
import { DesignFormData, SnowboardTrick } from '@/types'

interface SnowboardFormProps {
  onSubmit: (data: DesignFormData) => void
  isGenerating: boolean
}

interface UploadState {
  isUploading: boolean
  isSuccess: boolean
  error: string | null
  previewUrl: string | null
}

export default function SnowboardForm({ onSubmit, isGenerating }: SnowboardFormProps) {
  const [formData, setFormData] = useState<DesignFormData>({
    boardDescription: '',
    boardText: '',
    primaryColor: '#1e40af',
    secondaryColor: '#dc2626',
  })

  const [uploadState, setUploadState] = useState<UploadState>({
    isUploading: false,
    isSuccess: false,
    error: null,
    previewUrl: null,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Reset upload state
    setUploadState({
      isUploading: true,
      isSuccess: false,
      error: null,
      previewUrl: null,
    })

    try {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        throw new Error('Please select a valid image file')
      }

      // Validate file size (max 10MB)
      const maxSize = 10 * 1024 * 1024 // 10MB
      if (file.size > maxSize) {
        throw new Error('Image size must be less than 10MB')
      }

      // Create preview URL
      const previewUrl = URL.createObjectURL(file)

      // Simulate upload processing time
      await new Promise(resolve => setTimeout(resolve, 500))

      // Update form data and upload state
      setFormData(prev => ({ ...prev, uploadedImage: file }))
      setUploadState({
        isUploading: false,
        isSuccess: true,
        error: null,
        previewUrl,
      })
    } catch (error) {
      setUploadState({
        isUploading: false,
        isSuccess: false,
        error: error instanceof Error ? error.message : 'Upload failed. Please try again.',
        previewUrl: null,
      })
    }
  }

  const handleRemoveImage = () => {
    if (uploadState.previewUrl) {
      URL.revokeObjectURL(uploadState.previewUrl)
    }
    setFormData(prev => ({ ...prev, uploadedImage: undefined }))
    setUploadState({
      isUploading: false,
      isSuccess: false,
      error: null,
      previewUrl: null,
    })
  }

  // Cleanup preview URL on component unmount
  useEffect(() => {
    return () => {
      if (uploadState.previewUrl) {
        URL.revokeObjectURL(uploadState.previewUrl)
      }
    }
  }, [uploadState.previewUrl])

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 h-fit">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Customize Your Snowboard</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Board Description
          </label>
          <textarea
            value={formData.boardDescription}
            onChange={(e) => setFormData(prev => ({ ...prev, boardDescription: e.target.value }))}
            placeholder="Describe your ideal snowboard design (e.g., 'mountain peaks with geometric patterns', 'retro 80s style with neon colors', 'minimalist with clean lines')"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent h-20 resize-none"
            rows={3}
          />
          <p className="text-xs text-gray-500 mt-1">
            Describe the style, graphics, or design inspiration for your snowboard
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Board Text
          </label>
          <input
            type="text"
            value={formData.boardText}
            onChange={(e) => setFormData(prev => ({ ...prev, boardText: e.target.value }))}
            placeholder="Enter the text to display on your snowboard"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            This text will appear on your snowboard design
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Primary Color
            </label>
            <input
              type="color"
              value={formData.primaryColor}
              onChange={(e) => setFormData(prev => ({ ...prev, primaryColor: e.target.value }))}
              className="w-full h-10 border border-gray-300 rounded-lg cursor-pointer"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Secondary Color
            </label>
            <input
              type="color"
              value={formData.secondaryColor}
              onChange={(e) => setFormData(prev => ({ ...prev, secondaryColor: e.target.value }))}
              className="w-full h-10 border border-gray-300 rounded-lg cursor-pointer"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Upload Image (Optional)
          </label>
          
          {/* Upload Area */}
          <div className="space-y-3">
            <div className="relative">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                id="image-upload"
                disabled={uploadState.isUploading}
              />
              <label
                htmlFor="image-upload"
                className={`flex items-center justify-center w-full px-4 py-2 text-sm font-semibold rounded-lg cursor-pointer transition-colors ${
                  uploadState.isUploading
                    ? 'text-gray-500 bg-gray-100 border border-gray-200 cursor-not-allowed'
                    : uploadState.isSuccess
                    ? 'text-green-700 bg-green-50 border border-green-200 hover:bg-green-100'
                    : 'text-blue-700 bg-blue-50 border border-blue-200 hover:bg-blue-100'
                }`}
              >
                {uploadState.isUploading ? (
                  <>
                    <svg className="w-4 h-4 mr-2 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Uploading...
                  </>
                ) : uploadState.isSuccess ? (
                  <>
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Image uploaded successfully
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    Upload Image
                  </>
                )}
              </label>
            </div>

            {/* Error Message */}
            {uploadState.error && (
              <div className="flex items-center p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
                <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {uploadState.error}
              </div>
            )}

            {/* Success Message and Preview */}
            {uploadState.isSuccess && uploadState.previewUrl && (
              <div className="flex items-center justify-between p-3 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center">
                  <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Image uploaded successfully
                </div>
                
                <div className="relative">
                  <img
                    src={uploadState.previewUrl}
                    alt="Uploaded preview"
                    className="w-12 h-12 object-cover rounded border border-gray-200 shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="absolute -top-1 -right-1 p-0.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-md"
                    title="Remove image"
                  >
                    <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            )}
          </div>

          <p className="text-xs text-gray-500 mt-1">
            Upload a logo, portrait, or any image to include in your design (max 10MB)
          </p>
        </div>

        <button
          type="submit"
          disabled={isGenerating || !formData.boardText || uploadState.isUploading}
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-4 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
        >
          {isGenerating ? (
            <div className="flex items-center justify-center">
              <svg className="w-4 h-4 mr-2 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Generating...
            </div>
          ) : uploadState.isUploading ? (
            <div className="flex items-center justify-center">
              <svg className="w-4 h-4 mr-2 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Processing Image...
            </div>
          ) : (
            'Generate Snowboard Design'
          )}
        </button>
      </form>
    </div>
  )
}