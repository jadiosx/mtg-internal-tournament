import { useState, useCallback } from 'react'
import { uploadPortrait } from '../firebase/storage'

export function usePortraitUpload(tid: string, pid: string) {
  const [progress, setProgress] = useState(0)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const upload = useCallback(
    async (file: File): Promise<{ url: string; path: string } | null> => {
      setUploading(true)
      setError(null)
      try {
        const result = await uploadPortrait(tid, pid, file, setProgress)
        return result
      } catch (e) {
        setError(String(e))
        return null
      } finally {
        setUploading(false)
        setProgress(0)
      }
    },
    [tid, pid]
  )

  return { upload, progress, uploading, error }
}
