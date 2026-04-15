'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/lib/auth/auth-context'
import { createSupabaseClient } from '@/lib/supabase/client'
import {
  CheckCircle2,
  AlertCircle,
  Link,
  Unlink,
  Loader2,
  ExternalLink,
  RefreshCw,
} from 'lucide-react'
import {
  GmailIcon,
  GoogleSheetsIcon,
  GoogleCalendarIcon,
  LinkedInIcon,
  InstagramIcon,
  FacebookIcon,
} from '@/components/icons/PlatformIcons'

type PlatformId =
  | 'gmail'
  | 'google_sheets'
  | 'google_calendar'
  | 'linkedin'
  | 'instagram'
  | 'facebook'

interface ConnectedAccount {
  id: string
  platform: string
  account_identifier: string
  status: string
  token_expires_at: string | null
  created_at: string
}

const PLATFORM_ICONS: Record<PlatformId, React.ComponentType<{ className?: string }>> = {
  gmail: GmailIcon,
  google_sheets: GoogleSheetsIcon,
  google_calendar: GoogleCalendarIcon,
  linkedin: LinkedInIcon,
  instagram: InstagramIcon,
  facebook: FacebookIcon,
}

const PLATFORM_DEFS: {
  id: PlatformId
  label: string
  description: string
  category: 'google' | 'social'
  oauthPath: string
}[] = [
  {
    id: 'gmail',
    label: 'Gmail',
    description: 'Send emails on your behalf',
    category: 'google',
    oauthPath: '/api/auth/google/gmail',
  },
  {
    id: 'google_sheets',
    label: 'Google Sheets',
    description: 'Read and write spreadsheet data',
    category: 'google',
    oauthPath: '/api/auth/google/sheets',
  },
  {
    id: 'google_calendar',
    label: 'Google Calendar',
    description: 'Create and manage calendar events',
    category: 'google',
    oauthPath: '/api/auth/google/calendar',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    description: 'Publish posts to your profile or company page',
    category: 'social',
    oauthPath: '/api/auth/linkedin',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    description: 'Publish to your Business or Creator account',
    category: 'social',
    oauthPath: '/api/auth/instagram',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    description: 'Publish posts to your Facebook page',
    category: 'social',
    oauthPath: '/api/auth/facebook',
  },
]

function PlatformCard({
  platform,
  account,
  onDisconnect,
  disconnecting,
}: {
  platform: (typeof PLATFORM_DEFS)[0]
  account: ConnectedAccount | undefined
  onDisconnect: (id: string) => void
  disconnecting: string | null
}) {
  const isConnected = !!account && account.status === 'connected'
  const isExpired = !!account && account.status === 'expired'

  function handleConnect() {
    window.location.href = platform.oauthPath
  }

  const PlatformIconComponent = PLATFORM_ICONS[platform.id]

  return (
    <div
      className={`bg-white border rounded-xl p-5 flex items-start justify-between gap-4 transition-all ${
        isConnected
          ? 'border-green-200 shadow-sm'
          : isExpired
          ? 'border-amber-200'
          : 'border-gray-200'
      }`}
    >
      <div className="flex items-start gap-3">
        <PlatformIconComponent className="w-8 h-8 shrink-0 mt-0.5" />
        <div>
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-gray-900">{platform.label}</p>
            {isConnected && (
              <span className="flex items-center gap-0.5 text-[10px] font-medium text-green-600 bg-green-50 px-1.5 py-0.5 rounded-full">
                <CheckCircle2 className="w-3 h-3" />
                Connected
              </span>
            )}
            {isExpired && (
              <span className="flex items-center gap-0.5 text-[10px] font-medium text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-full">
                <AlertCircle className="w-3 h-3" />
                Expired
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 mt-0.5">{platform.description}</p>
          {account && (
            <p className="text-xs text-gray-400 mt-1 font-mono">{account.account_identifier}</p>
          )}
          {isExpired && (
            <p className="text-xs text-amber-600 mt-1">
              Token expired — reconnect to continue using this platform
            </p>
          )}
        </div>
      </div>

      <div className="shrink-0">
        {isConnected ? (
          <button
            onClick={() => onDisconnect(account!.id)}
            disabled={disconnecting === account!.id}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 bg-white border border-red-200 rounded-lg hover:bg-red-50 disabled:opacity-50 transition-colors"
          >
            {disconnecting === account!.id ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Unlink className="w-3.5 h-3.5" />
            )}
            Disconnect
          </button>
        ) : isExpired ? (
          <button
            onClick={handleConnect}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reconnect
          </button>
        ) : (
          <button
            onClick={handleConnect}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <Link className="w-3.5 h-3.5" />
            Connect
          </button>
        )}
      </div>
    </div>
  )
}

export default function IntegrationsPage() {
  const { user } = useAuth()
  const [accounts, setAccounts] = useState<ConnectedAccount[]>([])
  const [loading, setLoading] = useState(true)
  const [disconnecting, setDisconnecting] = useState<string | null>(null)

  async function fetchAccounts() {
    if (!user) return
    const supabase = createSupabaseClient()
    const { data } = await supabase
      .from('social_accounts')
      .select('id, platform, account_identifier, status, token_expires_at, created_at')
    setAccounts((data as ConnectedAccount[]) ?? [])
    setLoading(false)
  }

  useEffect(() => {
    fetchAccounts()
  }, [user])

  async function handleDisconnect(accountId: string) {
    setDisconnecting(accountId)
    const supabase = createSupabaseClient()
    await supabase
      .from('social_accounts')
      .update({ status: 'disconnected' })
      .eq('id', accountId)
    await fetchAccounts()
    setDisconnecting(null)
  }

  const connectedCount = accounts.filter(a => a.status === 'connected').length

  const googlePlatforms = PLATFORM_DEFS.filter(p => p.category === 'google')
  const socialPlatforms = PLATFORM_DEFS.filter(p => p.category === 'social')

  function accountForPlatform(id: string) {
    return accounts.find(a => a.platform === id && a.status !== 'disconnected')
  }

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Integrations</h1>
        <p className="text-sm text-gray-500 mt-1">
          Connect your accounts to enable agent automation.{' '}
          <span className="text-indigo-600 font-medium">
            {connectedCount}/6 connected
          </span>
        </p>
      </div>

      {/* Progress bar */}
      {!loading && (
        <div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div
              className="bg-indigo-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${(connectedCount / 6) * 100}%` }}
            />
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
        </div>
      ) : (
        <>
          {/* Google Workspace */}
          <section>
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Google Workspace
            </h2>
            <div className="space-y-3">
              {googlePlatforms.map(platform => (
                <PlatformCard
                  key={platform.id}
                  platform={platform}
                  account={accountForPlatform(platform.id)}
                  onDisconnect={handleDisconnect}
                  disconnecting={disconnecting}
                />
              ))}
            </div>
          </section>

          {/* Social Media */}
          <section>
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Social Media
            </h2>
            <div className="space-y-3">
              {socialPlatforms.map(platform => (
                <PlatformCard
                  key={platform.id}
                  platform={platform}
                  account={accountForPlatform(platform.id)}
                  onDisconnect={handleDisconnect}
                  disconnecting={disconnecting}
                />
              ))}
            </div>
          </section>

          {/* Note */}
          <div className="flex items-start gap-2 p-4 bg-blue-50 border border-blue-100 rounded-xl text-xs text-blue-700">
            <ExternalLink className="w-4 h-4 shrink-0 mt-0.5" />
            <p>
              OAuth connection flows will redirect you to each platform's authorization page.
              Tokens are encrypted and stored securely. The agent will automatically refresh
              tokens before they expire.
            </p>
          </div>
        </>
      )}
    </div>
  )
}
