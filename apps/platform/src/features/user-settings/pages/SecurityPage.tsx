import { useState } from 'react'
import toast from 'react-hot-toast'
import {
  Shield, ShieldCheck, Smartphone, Monitor, Tablet, AlertTriangle,
  CheckCircle2, XCircle, LogOut, Key, Clock, MapPin, Wifi,
} from 'lucide-react'
import { Card, CardBody, CardHeader, CardTitle, Button, Badge, Dialog } from '@/components/user-shared'
import { useSecurityStore } from '@/stores/security.store'
import type { Session, LoginEvent } from '@/stores/security.store'

const MOCK_QR = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="%23fff"/><rect x="10" y="10" width="60" height="60" rx="4" fill="%23000"/><rect x="20" y="20" width="40" height="40" rx="2" fill="%23fff"/><rect x="28" y="28" width="24" height="24" fill="%23000"/><rect x="130" y="10" width="60" height="60" rx="4" fill="%23000"/><rect x="140" y="20" width="40" height="40" rx="2" fill="%23fff"/><rect x="148" y="28" width="24" height="24" fill="%23000"/><rect x="10" y="130" width="60" height="60" rx="4" fill="%23000"/><rect x="20" y="140" width="40" height="40" rx="2" fill="%23fff"/><rect x="28" y="148" width="24" height="24" fill="%23000"/><rect x="85" y="10" width="10" height="10" fill="%23000"/><rect x="100" y="10" width="10" height="10" fill="%23000"/><rect x="85" y="25" width="10" height="10" fill="%23000"/><rect x="85" y="85" width="10" height="10" fill="%23000"/><rect x="100" y="100" width="10" height="10" fill="%23000"/><rect x="115" y="85" width="10" height="10" fill="%23000"/><rect x="130" y="100" width="10" height="10" fill="%23000"/><rect x="145" y="115" width="10" height="10" fill="%23000"/><rect x="160" y="130" width="10" height="10" fill="%23000"/><rect x="85" y="130" width="10" height="10" fill="%23000"/><rect x="85" y="145" width="10" height="10" fill="%23000"/><rect x="100" y="160" width="10" height="10" fill="%23000"/><rect x="115" y="145" width="10" height="10" fill="%23000"/></svg>'

const BACKUP_CODES = [
  'XKQT-7F2M', 'BNVP-3R8W', 'CZJL-5D4K', 'HMSY-9G1N',
  'PRXF-6T0E', 'WDUA-2V7B', 'LQIK-4C8H', 'FTZO-1S3J',
]

function deviceIcon(device: string) {
  if (/iphone|android|mobile/i.test(device)) return <Smartphone size={15} className="shrink-0" />
  if (/ipad|tablet/i.test(device)) return <Tablet size={15} className="shrink-0" />
  return <Monitor size={15} className="shrink-0" />
}

function SessionRow({ session, onTerminate }: { session: Session; onTerminate: () => void }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500 dark:bg-gray-800">
          {deviceIcon(session.device)}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{session.device}</span>
            {session.isCurrent && (
              <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-semibold text-green-700 dark:bg-green-900/30 dark:text-green-400">
                This device
              </span>
            )}
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-gray-400">
            <span className="flex items-center gap-1"><Wifi size={10} />{session.browser} · {session.os}</span>
            <span className="flex items-center gap-1"><MapPin size={10} />{session.location}</span>
            <span className="flex items-center gap-1"><Clock size={10} />{session.lastSeen}</span>
          </div>
          <p className="mt-0.5 font-mono text-[10px] text-gray-400">{session.ip}</p>
        </div>
      </div>
      {!session.isCurrent && (
        <button
          type="button"
          onClick={onTerminate}
          className="cursor-pointer shrink-0 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/30"
        >
          Terminate
        </button>
      )}
    </div>
  )
}

function LoginRow({ event }: { event: LoginEvent }) {
  return (
    <div className="flex items-center gap-3 py-2.5">
      <div className={[
        'flex h-6 w-6 shrink-0 items-center justify-center rounded-full',
        event.status === 'success' ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30',
      ].join(' ')}>
        {event.status === 'success'
          ? <CheckCircle2 size={12} className="text-green-600 dark:text-green-400" />
          : <XCircle size={12} className="text-red-600 dark:text-red-400" />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-medium text-gray-700 dark:text-gray-300">{event.timestamp}</span>
          {event.reason && (
            <span className="text-red-500 dark:text-red-400">— {event.reason}</span>
          )}
        </div>
        <div className="mt-0.5 flex flex-wrap gap-x-3 text-[11px] text-gray-400">
          <span>{event.device} · {event.browser}</span>
          <span className="flex items-center gap-1"><MapPin size={9} />{event.location} ({event.ip})</span>
        </div>
      </div>
    </div>
  )
}

export const SecurityPage = () => {
  const { twoFactor, sessions, loginHistory, enableTwoFactor, disableTwoFactor, terminateSession, terminateAllOther } = useSecurityStore()

  const [setup2FAOpen, setSetup2FAOpen]       = useState(false)
  const [disable2FAOpen, setDisable2FAOpen]   = useState(false)
  const [backupOpen, setBackupOpen]           = useState(false)
  const [step, setStep]                       = useState<'scan' | 'verify' | 'codes'>('scan')
  const [code, setCode]                       = useState('')

  const confirmSetup = () => {
    if (code.replace(/\s/g, '').length !== 6) { toast.error('Enter the 6-digit code'); return }
    enableTwoFactor()
    setStep('codes')
  }

  const closeSetup = () => {
    setSetup2FAOpen(false)
    setStep('scan')
    setCode('')
  }

  return (
    <div className="flex max-w-2xl flex-col gap-4">

      {/* Two-Factor Authentication */}
      <Card>
        <CardHeader>
          <div className="flex w-full items-center justify-between">
            <div className="flex items-center gap-2">
              <CardTitle>Two-Factor Authentication</CardTitle>
              {twoFactor.enabled
                ? <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-bold text-green-700 dark:bg-green-900/30 dark:text-green-400">ENABLED</span>
                : <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-gray-500 dark:bg-gray-800">DISABLED</span>}
            </div>
            {twoFactor.enabled
              ? (
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => setBackupOpen(true)}>
                    Backup codes
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => setDisable2FAOpen(true)}>
                    Disable
                  </Button>
                </div>
              )
              : (
                <Button size="sm" leftIcon={<Shield size={13} />} onClick={() => setSetup2FAOpen(true)}>
                  Enable 2FA
                </Button>
              )}
          </div>
        </CardHeader>
        <CardBody>
          {twoFactor.enabled ? (
            <div className="flex items-start gap-3 rounded-xl bg-green-50 p-3 dark:bg-green-950/30">
              <ShieldCheck size={16} className="mt-0.5 shrink-0 text-green-600 dark:text-green-400" />
              <div>
                <p className="text-sm font-medium text-green-800 dark:text-green-300">Your account is protected</p>
                <p className="text-xs text-green-600 dark:text-green-400">Authenticator app (TOTP) · {twoFactor.backupCodesRemaining} backup codes remaining</p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3 rounded-xl bg-amber-50 p-3 dark:bg-amber-950/30">
              <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
              <div>
                <p className="text-sm font-medium text-amber-800 dark:text-amber-300">2FA is not enabled</p>
                <p className="text-xs text-amber-600 dark:text-amber-400">Add a second verification step to protect your account from unauthorised access.</p>
              </div>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Active Sessions */}
      <Card>
        <CardHeader>
          <div className="flex w-full items-center justify-between">
            <CardTitle>Active Sessions</CardTitle>
            {sessions.filter(s => !s.isCurrent).length > 0 && (
              <button
                type="button"
                onClick={() => { terminateAllOther(); toast.success('All other sessions terminated') }}
                className="cursor-pointer text-xs font-medium text-red-600 hover:underline dark:text-red-400"
              >
                Terminate all others
              </button>
            )}
          </div>
        </CardHeader>
        <CardBody>
          <p className="mb-3 text-sm text-gray-500">Devices currently signed in to your account.</p>
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {sessions.map(s => (
              <SessionRow
                key={s.id}
                session={s}
                onTerminate={() => { terminateSession(s.id); toast.success('Session terminated') }}
              />
            ))}
          </div>
        </CardBody>
      </Card>

      {/* Login History */}
      <Card>
        <CardHeader><CardTitle>Login History</CardTitle></CardHeader>
        <CardBody>
          <p className="mb-3 text-sm text-gray-500">Recent sign-in attempts to your account.</p>
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {loginHistory.map(e => <LoginRow key={e.id} event={e} />)}
          </div>
        </CardBody>
      </Card>

      {/* Setup 2FA Dialog */}
      <Dialog
        open={setup2FAOpen}
        onClose={closeSetup}
        title="Set Up Two-Factor Authentication"
        description="Use an authenticator app like Google Authenticator or Authy."
        size="md"
        footer={
          step === 'scan' ? (
            <div className="flex items-center gap-3">
              <Button onClick={() => setStep('verify')}>Next — Enter code</Button>
              <button type="button" onClick={closeSetup} className="cursor-pointer text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">Cancel</button>
            </div>
          ) : step === 'verify' ? (
            <div className="flex items-center gap-3">
              <Button onClick={confirmSetup}>Verify &amp; Enable</Button>
              <button type="button" onClick={() => setStep('scan')} className="cursor-pointer text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">Back</button>
            </div>
          ) : (
            <Button onClick={closeSetup}>Done — I've saved my codes</Button>
          )
        }
      >
        {step === 'scan' && (
          <div className="flex flex-col items-center gap-4">
            <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-700">
              <img src={MOCK_QR} alt="QR code" className="h-40 w-40" />
            </div>
            <p className="text-center text-sm text-gray-500">Scan this QR code with your authenticator app.</p>
            <div className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 dark:border-gray-700 dark:bg-gray-800">
              <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-wide text-gray-400">Manual entry key</p>
              <p className="font-mono text-sm text-gray-700 dark:text-gray-300">JBSW Y3DP EHPK 3PXP</p>
            </div>
          </div>
        )}
        {step === 'verify' && (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-gray-500">Enter the 6-digit code shown in your authenticator app to confirm setup.</p>
            <input
              type="text"
              inputMode="numeric"
              maxLength={7}
              value={code}
              onChange={e => setCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
              placeholder="000000"
              className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-center font-mono text-2xl tracking-[0.5em] text-gray-800 placeholder-gray-300 focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
            />
          </div>
        )}
        {step === 'codes' && (
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 dark:bg-amber-950/30">
              <Key size={14} className="mt-0.5 shrink-0 text-amber-600" />
              <p className="text-xs text-amber-700 dark:text-amber-300">Save these backup codes in a secure place. Each code can only be used once if you lose access to your authenticator app.</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {BACKUP_CODES.map(c => (
                <code key={c} className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-center font-mono text-sm text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
                  {c}
                </code>
              ))}
            </div>
          </div>
        )}
      </Dialog>

      {/* Disable 2FA Dialog */}
      <Dialog
        open={disable2FAOpen}
        onClose={() => setDisable2FAOpen(false)}
        title="Disable Two-Factor Authentication"
        description="This will remove the extra layer of protection from your account."
        size="sm"
        footer={
          <div className="flex items-center gap-3">
            <Button variant="danger" onClick={() => { disableTwoFactor(); setDisable2FAOpen(false); toast.success('2FA disabled') }}>
              Yes, disable 2FA
            </Button>
            <button type="button" onClick={() => setDisable2FAOpen(false)} className="cursor-pointer text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">Cancel</button>
          </div>
        }
      >
        <div className="flex items-start gap-3 rounded-xl bg-red-50 p-3 dark:bg-red-950/30">
          <AlertTriangle size={16} className="mt-0.5 shrink-0 text-red-600" />
          <p className="text-sm text-red-700 dark:text-red-300">Your account will only be protected by your password. We strongly recommend keeping 2FA enabled on a security platform.</p>
        </div>
      </Dialog>

      {/* Backup Codes Dialog */}
      <Dialog
        open={backupOpen}
        onClose={() => setBackupOpen(false)}
        title="Backup Codes"
        description="Use these if you lose access to your authenticator app."
        size="sm"
        footer={<Button onClick={() => setBackupOpen(false)}>Close</Button>}
      >
        <div className="grid grid-cols-2 gap-2">
          {BACKUP_CODES.map(c => (
            <code key={c} className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-center font-mono text-sm text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
              {c}
            </code>
          ))}
        </div>
      </Dialog>
    </div>
  )
}
