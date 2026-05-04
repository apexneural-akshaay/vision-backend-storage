import { useState } from 'react'
import toast from 'react-hot-toast'
import {
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  Input,
  Button,
  Avatar,
} from '@/components/user-shared'
import { useAuthStore } from '@/stores/user-auth.store'

export const ProfilePage = () => {
  const user = useAuthStore(s => s.user)
  const updateProfile = useAuthStore(s => s.updateProfile)
  const [name, setName] = useState(user?.name ?? '')
  const [jobTitle, setJobTitle] = useState(user?.jobTitle ?? '')
  const [phone, setPhone] = useState(user?.phone ?? '')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  if (!user) return null

  const saveProfile = () => {
    updateProfile({ name, jobTitle, phone })
    toast.success('Profile updated')
  }

  const changePassword = () => {
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters')
      return
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }
    setPassword('')
    setConfirmPassword('')
    toast.success('Password updated')
  }

  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardBody>
          <div className="mb-5 flex items-center gap-4">
            <Avatar name={name || user.email} size="lg" />
            <div className="min-w-0">
              <p className="font-semibold text-gray-900 dark:text-gray-50">
                {name || 'Unnamed user'}
              </p>
              <p className="text-sm text-gray-500">{user.email}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              label="Full name"
              value={name}
              onChange={e => setName(e.target.value)}
            />
            <Input
              label="Email"
              value={user.email}
              disabled
              helperText="Email cannot be changed"
            />
            <Input
              label="Job title"
              value={jobTitle}
              onChange={e => setJobTitle(e.target.value)}
              placeholder="Safety Manager"
            />
            <Input
              label="Phone"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
            />
          </div>

          <div className="mt-5 flex justify-end">
            <Button onClick={saveProfile}>Save changes</Button>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Change password</CardTitle>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              label="New password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              helperText="At least 8 characters"
            />
            <Input
              label="Confirm password"
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
            />
          </div>
          <div className="mt-5 flex justify-end">
            <Button onClick={changePassword} variant="secondary">
              Update password
            </Button>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}
