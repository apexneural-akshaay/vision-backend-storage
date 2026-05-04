import { useState } from 'react'
import { Plus, Copy, Check, Trash2, Key } from 'lucide-react'
import toast from 'react-hot-toast'
import {
  Card,
  CardHeader,
  CardTitle,
  CardBody,
  Button,
  Input,
  Dialog,
  EmptyState,
  Badge,
} from '@/components/user-shared'
import { useSettingsStore } from '@/stores/settings.store'
import { formatShortDate } from '@/lib/formatters'

export const ApiKeysPage = () => {
  const apiKeys = useSettingsStore(s => s.apiKeys)
  const createApiKey = useSettingsStore(s => s.createApiKey)
  const revokeApiKey = useSettingsStore(s => s.revokeApiKey)

  const [createOpen, setCreateOpen] = useState(false)
  const [name, setName] = useState('')
  const [createdKey, setCreatedKey] = useState<string | null>(null)
  const [createdKeyName, setCreatedKeyName] = useState<string>('')
  const [copied, setCopied] = useState(false)

  const handleCreate = () => {
    if (name.trim().length < 2) {
      toast.error('Give your key a name')
      return
    }
    const k = createApiKey(name.trim())
    setCreatedKey(k.key!)
    setCreatedKeyName(k.name)
    setName('')
    setCreateOpen(false)
  }

  const copy = () => {
    if (!createdKey) return
    navigator.clipboard.writeText(createdKey)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>API keys</CardTitle>
          <Button leftIcon={<Plus size={14} />} size="sm" onClick={() => setCreateOpen(true)}>
            Create key
          </Button>
        </CardHeader>
        <CardBody className="!p-0">
          {apiKeys.length === 0 ? (
            <div className="py-8">
              <EmptyState
                icon={Key}
                title="No API keys yet"
                description="Create a key to integrate Vision Platform with your systems."
                action={
                  <Button leftIcon={<Plus size={14} />} onClick={() => setCreateOpen(true)}>
                    Create key
                  </Button>
                }
              />
            </div>
          ) : (
            <ul className="divide-y divide-gray-100 dark:divide-gray-800">
              {apiKeys.map(k => (
                <li key={k.id} className="grid grid-cols-[1fr_auto] gap-3 p-4 md:grid-cols-[1fr_180px_140px_auto] md:items-center">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-medium text-gray-900 dark:text-gray-50">
                        {k.name}
                      </p>
                      {k.revoked && <Badge tone="danger" size="sm">Revoked</Badge>}
                    </div>
                    <p className="mt-0.5 font-mono text-xs text-gray-500">{k.prefix}</p>
                  </div>
                  <p className="hidden text-xs text-gray-500 md:block">
                    Created {formatShortDate(k.createdAt)}
                  </p>
                  <p className="hidden text-xs text-gray-500 md:block">
                    {k.lastUsedAt ? `Last used ${formatShortDate(k.lastUsedAt)}` : 'Never used'}
                  </p>
                  <div className="flex justify-end">
                    {!k.revoked && (
                      <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={<Trash2 size={14} />}
                        className="text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                        onClick={() => {
                          if (!confirm(`Revoke "${k.name}"? This cannot be undone.`)) return
                          revokeApiKey(k.id)
                          toast.success('API key revoked')
                        }}
                      >
                        Revoke
                      </Button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>

      {/* Create dialog */}
      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create API key"
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate}>Create</Button>
          </div>
        }
      >
        <Input
          label="Name"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Production API"
          autoFocus
        />
      </Dialog>

      {/* Show-once key reveal */}
      <Dialog
        open={createdKey !== null}
        onClose={() => setCreatedKey(null)}
        title={`Copy your API key: ${createdKeyName}`}
        description="This key will only be shown once. Store it somewhere safe."
        size="md"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" leftIcon={copied ? <Check size={14} /> : <Copy size={14} />} onClick={copy}>
              {copied ? 'Copied' : 'Copy key'}
            </Button>
            <Button onClick={() => setCreatedKey(null)}>Done</Button>
          </div>
        }
      >
        <div className="rounded-lg bg-gray-50 dark:bg-gray-950 px-3 py-3 font-mono text-sm break-all">
          {createdKey}
        </div>
      </Dialog>
    </div>
  )
}
