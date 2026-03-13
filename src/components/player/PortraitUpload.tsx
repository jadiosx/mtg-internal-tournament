import { useRef, useState } from 'react'
import { usePortraitUpload } from '../../hooks/usePortraitUpload'
import { updateDoc } from 'firebase/firestore'
import { playerRef } from '../../firebase/firestore'

interface Props {
  tid: string
  pid: string
  currentUrl?: string | null
  onUploaded?: (url: string) => void
}

export default function PortraitUpload({ tid, pid, currentUrl, onUploaded }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(currentUrl ?? null)
  const { upload, progress, uploading } = usePortraitUpload(tid, pid)

  async function handleFile(file: File) {
    const objectUrl = URL.createObjectURL(file)
    setPreview(objectUrl)
    const result = await upload(file)
    if (result) {
      await updateDoc(playerRef(tid, pid), {
        portraitUrl: result.url,
        storagePath: result.path,
      })
      onUploaded?.(result.url)
    }
  }

  return (
    <div
      className="relative w-32 h-40 rounded-lg border-2 border-dashed border-mtg-border hover:border-gold cursor-pointer overflow-hidden group transition-colors"
      onClick={() => inputRef.current?.click()}
    >
      {preview ? (
        <img src={preview} alt="Portrait" className="w-full h-full object-cover object-top" />
      ) : (
        <div className="flex flex-col items-center justify-center h-full gap-2 text-gray-500 group-hover:text-gold transition-colors">
          <span className="text-3xl">📸</span>
          <span className="text-xs font-cinzel uppercase tracking-wider">Upload</span>
        </div>
      )}
      {uploading && (
        <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center gap-2">
          <div className="w-3/4 bg-mtg-border rounded-full h-1.5">
            <div className="bg-gold h-1.5 rounded-full transition-all" style={{ width: `${progress}%` }} />
          </div>
          <span className="text-gold text-xs font-cinzel">{Math.round(progress)}%</span>
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])}
      />
    </div>
  )
}
