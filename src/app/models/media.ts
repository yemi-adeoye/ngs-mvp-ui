export interface MediaRecording {
  blob: Blob | null,
  duration: number
  id: string
  url: string,
  type: 'AUDIO' | 'VIDEO'
}

export const MediaType = {
  audio: 'AUDIO',
  video: 'VIDEO',
  image: 'IMAGE'

}
