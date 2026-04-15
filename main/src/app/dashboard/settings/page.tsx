'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/lib/auth/auth-context'
import { createSupabaseClient } from '@/lib/supabase/client'
import {
  User,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Phone,
  Info,
} from 'lucide-react'
import { WhatsAppIcon } from '@/components/icons/PlatformIcons'

interface WhatsAppSession {
  id: string
  phone_number: string
  state: string
  current_task_id: string | null
  updated_at: string
}

interface Profile {
  full_name: string | null
  email: string | null
  avatar_url: string | null
}

function PhoneInput({
  value,
  onChange,
}: {
  value: string
  onChange: (v: string) => void
}) {
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value.replace(/[^+\d]/g, '')
    onChange(raw)
  }

  const isValid = /^\+\d{7,15}$/.test(value)

  return (
    <div>
      <div className="relative">
        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="tel"
          value={value}
          onChange={handleChange}
          placeholder="+1234567890"
          className={`w-full border rounded-lg pl-9 pr-3 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 ${
            value && !isValid
              ? 'border-red-300 focus:ring-red-400'
              : 'border-gray-200 focus:ring-indigo-500'
          }`}
        />
      </div>
      {value && !isValid && (
        <p className="text-xs text-red-500 mt-1">
          Enter a valid E.164 number (e.g. +12125550100)
        </p>
      )}
    </div>
  )
}

export default function SettingsPage() {
  const { user } = useAuth()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [session, setWhatsAppSession] = useState<WhatsAppSession | null>(null)
  const [phone, setPhone] = useState('')
  const [savingPhone, setSavingPhone] = useState(false)
  const [phoneMsg, setPhoneMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return

    const supabase = createSupabaseClient()

    async function fetchData() {
      const [profileRes, sessionRes] = await Promise.all([
        supabase.from('profiles').select('full_name, email, avatar_url').eq('id', user!.id).single(),
        supabase.from('whatsapp_sessions').select('*').eq('user_id', user!.id).maybeSingle(),
      ])

      if (profileRes.data) setProfile(profileRes.data as Profile)
      if (sessionRes.data) {
        setWhatsAppSession(sessionRes.data as WhatsAppSession)
        setPhone(sessionRes.data.phone_number)
      }
      setLoading(false)
    }

    fetchData()
  }, [user])

  const phoneIsValid = /^\+\d{7,15}$/.test(phone)

  async function handleSavePhone() {
    if (!user || !phoneIsValid) return
    setSavingPhone(true)
    setPhoneMsg(null)

    const supabase = createSupabaseClient()

    if (session) {
      const { error } = await supabase
        .from('whatsapp_sessions')
        .update({ phone_number: phone })
        .eq('id', session.id)

      if (error) {
        setPhoneMsg({ type: 'error', text: error.message })
      } else {
        setPhoneMsg({ type: 'success', text: 'WhatsApp number updated.' })
        setWhatsAppSession(prev => prev ? { ...prev, phone_number: phone } : prev)
      }
    } else {
      const { error } = await supabase
        .from('whatsapp_sessions')
        .insert({ user_id: user.id, phone_number: phone, state: 'idle' })

      if (error) {
        setPhoneMsg({ type: 'error', text: error.message })
      } else {
        setPhoneMsg({ type: 'success', text: 'WhatsApp number registered.' })
      }
    }

    setSavingPhone(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    )
  }

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500 mt-1">Manage your account and agent configuration</p>
      </div>

      {/* Profile card */}
      <section className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
          <User className="w-4 h-4 text-gray-400" />
          <h2 className="text-sm font-semibold text-gray-900">Profile</h2>
        </div>
        <div className="p-5 space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-xl font-bold shrink-0">
              {(profile?.full_name ?? user?.email ?? 'U').charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">
                {profile?.full_name ?? 'No name set'}
              </p>
              <p className="text-sm text-gray-500">{profile?.email ?? user?.email}</p>
              <p className="text-xs text-gray-400 mt-0.5 font-mono">{user?.id}</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 bg-gray-50 rounded-lg px-3 py-2">
            Profile information is managed via Google OAuth. To update your name or avatar,
            update your Google account and sign in again.
          </p>
        </div>
      </section>

      {/* WhatsApp configuration */}
      <section className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
          <WhatsAppIcon className="w-5 h-5" />
          <h2 className="text-sm font-semibold text-gray-900">WhatsApp Agent</h2>
          {session && (
            <span className="ml-auto flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full font-medium">
              <CheckCircle2 className="w-3 h-3" />
              Active
            </span>
          )}
        </div>
        <div className="p-5 space-y-4">
          <div className="flex items-start gap-2 text-xs text-blue-700 bg-blue-50 border border-blue-100 rounded-lg px-3 py-2.5">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <p>
              Register your WhatsApp number to enable the AI agent. Once registered, you can
              send marketing tasks via WhatsApp and the agent will generate a plan for your approval.
            </p>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1.5">
              WhatsApp Phone Number (E.164 format)
            </label>
            <PhoneInput value={phone} onChange={setPhone} />
          </div>

          {session && (
            <div className="space-y-1.5 text-xs text-gray-500">
              <p>
                <span className="font-medium text-gray-700">Registered number: </span>
                <span className="font-mono">{session.phone_number}</span>
              </p>
              <p>
                <span className="font-medium text-gray-700">Session state: </span>
                <span className="capitalize">{session.state}</span>
              </p>
              {session.current_task_id && (
                <p>
                  <span className="font-medium text-gray-700">Active task: </span>
                  <span className="font-mono text-indigo-600">{session.current_task_id}</span>
                </p>
              )}
            </div>
          )}

          {phoneMsg && (
            <div
              className={`flex items-center gap-2 text-xs px-3 py-2 rounded-lg border ${
                phoneMsg.type === 'success'
                  ? 'text-green-700 bg-green-50 border-green-100'
                  : 'text-red-600 bg-red-50 border-red-100'
              }`}
            >
              {phoneMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              {phoneMsg.text}
            </div>
          )}

          <button
            onClick={handleSavePhone}
            disabled={savingPhone || !phoneIsValid || phone === session?.phone_number}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {savingPhone && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {session ? 'Update Number' : 'Register Number'}
          </button>
        </div>
      </section>

      {/* Danger zone */}
      <section className="bg-white border border-red-100 rounded-xl overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-red-100">
          <AlertCircle className="w-4 h-4 text-red-400" />
          <h2 className="text-sm font-semibold text-red-700">Danger Zone</h2>
        </div>
        <div className="p-5">
          <p className="text-sm text-gray-600 mb-3">
            Signing out will end your session. You can sign back in at any time.
          </p>
          <a
            href="/api/auth/signout"
            className="inline-flex items-center px-4 py-2 text-sm font-medium text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
          >
            Sign out
          </a>
        </div>
      </section>
    </div>
  )
}
