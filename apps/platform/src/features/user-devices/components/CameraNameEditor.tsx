import { useState, useRef, useEffect } from 'react'
import { Check, X, Pencil } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useAuthStore } from '@/stores/user-auth.store'
import { useCamerasStore } from '@/stores/cameras.store'
import { suggestNames } from '@/lib/locationNames'
import type { Camera } from '@/types'

interface CameraNameEditorProps {
  camera: Camera
  size?: 'sm' | 'md'
  onSaved?: () => void
  className?: string
}

export const CameraNameEditor = ({
  camera,
  size = 'md',
  onSaved,
  className,
}: CameraNameEditorProps) => {
  const industry = useAuthStore(s => s.org?.industry ?? 'other')
  const allCameras = useCamerasStore(s => s.cameras)
  const updateCamera = useCamerasStore(s => s.updateCamera)

  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(camera.name)
  const inputRef = useRef<HTMLInputElement>(null)

  const usedNames = allCameras
    .filter(c => c.macId === camera.macId && c.id !== camera.id)
    .map(c => c.name)

  const suggestions = suggestNames(industry, usedNames, value).slice(0, 6)

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [editing])

  const save = (next?: string) => {
    const name = (next ?? value).trim()
    if (!name) {
      setValue(camera.name)
      setEditing(false)
      return
    }
    updateCamera(camera.id, { name })
    setEditing(false)
    onSaved?.()
  }

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => {
          setValue(camera.name)
          setEditing(true)
        }}
        className={cn(
          'group inline-flex cursor-pointer items-center gap-1 rounded-md px-1 -mx-1 text-left',
          'hover:bg-gray-100 dark:hover:bg-gray-800',
          size === 'sm' ? 'text-sm' : 'text-base',
          className,
        )}
      >
        <span className="font-medium text-gray-900 dark:text-gray-50">{camera.name}</span>
        <Pencil
          size={12}
          className="text-gray-400 opacity-0 transition-opacity group-hover:opacity-100"
        />
      </button>
    )
  }

  return (
    <div className={cn('relative', className)}>
      <div className="flex items-center gap-1">
        <input
          ref={inputRef}
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter') save()
            else if (e.key === 'Escape') setEditing(false)
          }}
          className={cn(
            'min-w-0 flex-1 rounded-md border border-gray-300 bg-white px-2 py-1 text-sm dark:border-gray-700 dark:bg-gray-900',
            'focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500',
          )}
        />
        <button
          type="button"
          onClick={() => save()}
          aria-label="Save"
          className="cursor-pointer rounded-md bg-brand-500 p-1.5 text-white hover:bg-brand-600"
        >
          <Check size={14} />
        </button>
        <button
          type="button"
          onClick={() => setEditing(false)}
          aria-label="Cancel"
          className="cursor-pointer rounded-md p-1.5 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <X size={14} />
        </button>
      </div>

      {suggestions.length > 0 && (
        <ul className="absolute left-0 top-full z-10 mt-1 w-full overflow-hidden rounded-lg border border-gray-200 bg-white shadow-card dark:border-gray-800 dark:bg-gray-900">
          {suggestions.map(name => (
            <li key={name}>
              <button
                type="button"
                onMouseDown={e => e.preventDefault()}
                onClick={() => save(name)}
                className="block w-full cursor-pointer px-3 py-1.5 text-left text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-800"
              >
                {name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
