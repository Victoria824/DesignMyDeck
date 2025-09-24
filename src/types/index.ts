export interface DesignFormData {
  boardDescription: string
  boardText: string
  primaryColor: string
  secondaryColor: string
  uploadedImage?: File
  selectedTrick?: SnowboardTrick
}

export type SnowboardTrick = 'nose-grab' | 'mute-grab' | 'melon-grab' | 'method-grab' | 'seatbelt-grab'

export interface GenerationState {
  isGenerating: boolean
  error: string | null
  topImage: string | null
  bottomImage: string | null
  videoGenerating: boolean
  videoUrl: string | null
  videoError: string | null
}