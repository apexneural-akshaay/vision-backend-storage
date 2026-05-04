import { useState } from 'react'
import toast from 'react-hot-toast'
import { Plus, Trash2, Clock, User } from 'lucide-react'
import { Card, CardBody, CardHeader, CardTitle, Button, Dialog, Select } from '@/components/user-shared'
import { useOnCallStore, type Shift, type Weekday } from '@/stores/oncall.store'

const DAYS: Weekday[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const DAY_FULL: Record<Weekday, string> = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' }

const TEAM_MEMBERS = [
  { id: 'u1', name: 'Arjun Mehta',  initials: 'AM', color: '#6366f1' },
  { id: 'u2', name: 'Priya Singh',  initials: 'PS', color: '#0ea5e9' },
  { id: 'u3', name: 'Rohan Desai',  initials: 'RD', color: '#10b981' },
  { id: 'u4', name: 'Kavita Rao',   initials: 'KR', color: '#f59e0b' },
  { id: 'u5', name: 'Sameer Khan',  initials: 'SK', color: '#ef4444' },
]

const HOUR_OPTIONS = Array.from({ length: 24 }, (_, i) => {
  const h = i.toString().padStart(2, '0')
  return { value: `${h}:00`, label: `${h}:00` }
})

const MEMBER_OPTIONS = TEAM_MEMBERS.map(m => ({ value: m.id, label: m.name }))
const DAY_OPTIONS = DAYS.map(d => ({ value: d, label: DAY_FULL[d] }))

function getCurrentShifts(shifts: Shift[]): Shift[] {
  const now = new Date()
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const
  const todayKey = dayNames[now.getDay()] as Weekday
  const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
  return shifts.filter(s => s.day === todayKey && s.startTime <= currentTime && (s.endTime > currentTime || s.endTime < s.startTime))
}

function Avatar({ initials, color, size = 28 }: { initials: string; color: string; size?: number }) {
  return (
    <div
      style={{ width: size, height: size, background: color, fontSize: size * 0.36 }}
      className="flex shrink-0 items-center justify-center rounded-full font-semibold text-white"
    >
      {initials}
    </div>
  )
}

function ShiftBlock({ shift, onDelete }: { shift: Shift; onDelete: () => void }) {
  return (
    <div
      className="group relative mb-1 flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-white"
      style={{ background: shift.color + 'cc' }}
    >
      <Avatar initials={shift.assigneeInitials} color={shift.color} size={20} />
      <div className="min-w-0">
        <p className="truncate text-[10px] font-semibold leading-tight">{shift.assigneeName.split(' ')[0]}</p>
        <p className="text-[9px] leading-tight opacity-80">{shift.startTime}–{shift.endTime}</p>
      </div>
      <button
        type="button"
        onClick={onDelete}
        className="absolute right-1 top-1 cursor-pointer hidden rounded p-0.5 text-white/70 hover:text-white group-hover:flex"
      >
        <Trash2 size={10} />
      </button>
    </div>
  )
}

const emptyForm = () => ({
  day: 'Mon' as Weekday,
  startTime: '07:00',
  endTime: '15:00',
  assigneeId: 'u1',
})

export const OnCallPage = () => {
  const { shifts, addShift, deleteShift } = useOnCallStore()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const patch = (p: Partial<typeof form>) => setForm(f => ({ ...f, ...p }))

  const currentShifts = getCurrentShifts(shifts)

  const save = () => {
    const member = TEAM_MEMBERS.find(m => m.id === form.assigneeId)
    if (!member) return
    addShift({
      day: form.day,
      startTime: form.startTime,
      endTime: form.endTime,
      assigneeId: member.id,
      assigneeName: member.name,
      assigneeInitials: member.initials,
      color: member.color,
    })
    toast.success('Shift added')
    setOpen(false)
    setForm(emptyForm())
  }

  return (
    <div className="flex max-w-3xl flex-col gap-4">

      {/* Currently on call */}
      <Card>
        <CardHeader><CardTitle>Currently On Call</CardTitle></CardHeader>
        <CardBody>
          {currentShifts.length === 0 ? (
            <p className="text-sm text-gray-400">No shift scheduled for this time slot.</p>
          ) : (
            <div className="flex flex-wrap gap-3">
              {currentShifts.map(s => (
                <div key={s.id} className="flex items-center gap-2.5 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 dark:border-gray-700 dark:bg-gray-800">
                  <Avatar initials={s.assigneeInitials} color={s.color} size={32} />
                  <div>
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{s.assigneeName}</p>
                    <p className="flex items-center gap-1 text-xs text-gray-400">
                      <Clock size={10} />{s.startTime} – {s.endTime}
                    </p>
                  </div>
                  <span className="ml-1 flex h-2 w-2 animate-pulse rounded-full bg-green-500" />
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      {/* Weekly schedule */}
      <Card>
        <CardHeader>
          <div className="flex w-full items-center justify-between">
            <CardTitle>Weekly Schedule</CardTitle>
            <Button size="sm" leftIcon={<Plus size={14} />} onClick={() => setOpen(true)}>
              Add Shift
            </Button>
          </div>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-7 gap-2">
            {DAYS.map(day => {
              const dayShifts = shifts.filter(s => s.day === day)
              const isToday = (() => {
                const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
                return dayNames[new Date().getDay()] === day
              })()
              return (
                <div key={day} className="min-w-0">
                  <div className={[
                    'mb-2 rounded-lg px-1.5 py-1 text-center text-xs font-semibold',
                    isToday
                      ? 'bg-brand-500 text-white'
                      : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
                  ].join(' ')}>
                    {day}
                  </div>
                  <div className="min-h-[80px]">
                    {dayShifts.length === 0 ? (
                      <div className="flex h-16 items-center justify-center rounded-lg border border-dashed border-gray-200 dark:border-gray-700">
                        <span className="text-[9px] text-gray-300 dark:text-gray-600">—</span>
                      </div>
                    ) : (
                      dayShifts.map(s => (
                        <ShiftBlock
                          key={s.id}
                          shift={s}
                          onDelete={() => { deleteShift(s.id); toast.success('Shift removed') }}
                        />
                      ))
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Legend */}
          <div className="mt-4 flex flex-wrap gap-3 border-t border-gray-100 pt-4 dark:border-gray-800">
            {TEAM_MEMBERS.map(m => (
              <div key={m.id} className="flex items-center gap-1.5">
                <Avatar initials={m.initials} color={m.color} size={18} />
                <span className="text-xs text-gray-500">{m.name}</span>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      {/* Add Shift Dialog */}
      <Dialog
        open={open}
        onClose={() => { setOpen(false); setForm(emptyForm()) }}
        title="Add Shift"
        description="Assign a team member to a time block for the week."
        size="sm"
        footer={
          <div className="flex items-center gap-3">
            <Button onClick={save}>Add Shift</Button>
            <button type="button" onClick={() => { setOpen(false); setForm(emptyForm()) }} className="cursor-pointer text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">Cancel</button>
          </div>
        }
      >
        <div className="flex flex-col gap-4">
          <Select
            label="Day"
            value={form.day}
            onChange={e => patch({ day: e.target.value as Weekday })}
            options={DAY_OPTIONS}
          />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Start time"
              value={form.startTime}
              onChange={e => patch({ startTime: e.target.value })}
              options={HOUR_OPTIONS}
            />
            <Select
              label="End time"
              value={form.endTime}
              onChange={e => patch({ endTime: e.target.value })}
              options={HOUR_OPTIONS}
            />
          </div>
          <div>
            <Select
              label="Assigned to"
              value={form.assigneeId}
              onChange={e => patch({ assigneeId: e.target.value })}
              options={MEMBER_OPTIONS}
            />
            {form.assigneeId && (
              <div className="mt-2 flex items-center gap-2">
                {(() => {
                  const m = TEAM_MEMBERS.find(m => m.id === form.assigneeId)
                  return m ? <><Avatar initials={m.initials} color={m.color} size={24} /><span className="text-sm text-gray-600 dark:text-gray-400">{m.name}</span></> : null
                })()}
              </div>
            )}
          </div>
        </div>
      </Dialog>
    </div>
  )
}
