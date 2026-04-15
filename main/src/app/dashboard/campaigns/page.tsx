'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/lib/auth/auth-context'
import { createSupabaseClient } from '@/lib/supabase/client'
import {
  Plus,
  X,
  Loader2,
  Megaphone,
  Calendar,
  Tag,
} from 'lucide-react'

type CampaignStatus = 'draft' | 'active' | 'paused' | 'completed'

interface Campaign {
  id: string
  name: string
  description: string | null
  status: CampaignStatus
  start_date: string | null
  end_date: string | null
  target_platforms: string[] | null
  created_at: string
}

const PLATFORMS = ['linkedin', 'instagram', 'facebook']

const STATUS_CONFIG: Record<CampaignStatus, { label: string; class: string }> = {
  draft: { label: 'Draft', class: 'text-gray-600 bg-gray-100' },
  active: { label: 'Active', class: 'text-green-700 bg-green-50' },
  paused: { label: 'Paused', class: 'text-amber-700 bg-amber-50' },
  completed: { label: 'Completed', class: 'text-blue-700 bg-blue-50' },
}

const STATUS_OPTIONS: CampaignStatus[] = ['draft', 'active', 'paused', 'completed']

interface CampaignFormProps {
  onClose: () => void
  onSaved: () => void
  userId: string
  editing?: Campaign | null
}

function CampaignForm({ onClose, onSaved, userId, editing }: CampaignFormProps) {
  const [name, setName] = useState(editing?.name ?? '')
  const [description, setDescription] = useState(editing?.description ?? '')
  const [status, setStatus] = useState<CampaignStatus>(editing?.status ?? 'draft')
  const [startDate, setStartDate] = useState(editing?.start_date ?? '')
  const [endDate, setEndDate] = useState(editing?.end_date ?? '')
  const [platforms, setPlatforms] = useState<string[]>(editing?.target_platforms ?? [])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function togglePlatform(p: string) {
    setPlatforms(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p])
  }

  async function handleSubmit() {
    if (!name.trim()) {
      setError('Campaign name is required')
      return
    }
    setSubmitting(true)
    setError(null)

    const supabase = createSupabaseClient()
    const payload = {
      user_id: userId,
      name: name.trim(),
      description: description.trim() || null,
      status,
      start_date: startDate || null,
      end_date: endDate || null,
      target_platforms: platforms,
    }

    const { error: dbError } = editing
      ? await supabase.from('campaigns').update(payload).eq('id', editing.id)
      : await supabase.from('campaigns').insert(payload)

    setSubmitting(false)
    if (dbError) {
      setError(dbError.message)
      return
    }
    onSaved()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">
            {editing ? 'Edit Campaign' : 'New Campaign'}
          </h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-gray-100">
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1.5">Campaign Name *</label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Q2 Product Launch"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1.5">Description</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={2}
              placeholder="Brief campaign description"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-700 block mb-1.5">Status</label>
            <select
              value={status}
              onChange={e => setStatus(e.target.value as CampaignStatus)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {STATUS_OPTIONS.map(s => (
                <option key={s} value={s}>
                  {STATUS_CONFIG[s].label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-700 block mb-1.5">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-700 block mb-1.5">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                min={startDate}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-700 block mb-2">Target Platforms</label>
            <div className="flex gap-2">
              {PLATFORMS.map(p => (
                <button
                  key={p}
                  type="button"
                  onClick={() => togglePlatform(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize border transition-all ${
                    platforms.includes(p)
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
              {error}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2 px-6 py-4 border-t border-gray-100">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
          >
            {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {editing ? 'Save Changes' : 'Create Campaign'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function CampaignsPage() {
  const { user } = useAuth()
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Campaign | null>(null)
  const [statusFilter, setStatusFilter] = useState('all')

  async function fetchCampaigns() {
    if (!user) return
    const supabase = createSupabaseClient()
    const { data } = await supabase
      .from('campaigns')
      .select('*')
      .order('created_at', { ascending: false })
    setCampaigns((data as Campaign[]) ?? [])
    setLoading(false)
  }

  useEffect(() => {
    fetchCampaigns()
  }, [user])

  function openEdit(campaign: Campaign) {
    setEditing(campaign)
    setShowForm(true)
  }

  const filteredCampaigns = statusFilter === 'all'
    ? campaigns
    : campaigns.filter(c => c.status === statusFilter)

  const filterOptions = [
    { value: 'all', label: 'All' },
    { value: 'active', label: 'Active' },
    { value: 'draft', label: 'Draft' },
    { value: 'paused', label: 'Paused' },
    { value: 'completed', label: 'Completed' },
  ]

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {showForm && user && (
        <CampaignForm
          onClose={() => { setShowForm(false); setEditing(null) }}
          onSaved={fetchCampaigns}
          userId={user.id}
          editing={editing}
        />
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Campaigns</h1>
          <p className="text-sm text-gray-500 mt-1">Organize posts and tasks into campaigns</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Campaign
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {filterOptions.map(f => (
          <button
            key={f.value}
            onClick={() => setStatusFilter(f.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              statusFilter === f.value
                ? 'bg-indigo-600 text-white'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
        </div>
      ) : filteredCampaigns.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 bg-white border border-gray-200 rounded-xl text-center">
          <Megaphone className="w-10 h-10 text-gray-300 mb-3" />
          <p className="text-gray-500 font-medium">No campaigns yet</p>
          <p className="text-sm text-gray-400 mt-1">Create a campaign to group your marketing efforts</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredCampaigns.map(campaign => {
            const statusCfg = STATUS_CONFIG[campaign.status] ?? STATUS_CONFIG.draft
            return (
              <div
                key={campaign.id}
                className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => openEdit(campaign)}
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <h3 className="text-sm font-semibold text-gray-900 leading-snug">{campaign.name}</h3>
                  <span className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-medium ${statusCfg.class}`}>
                    {statusCfg.label}
                  </span>
                </div>

                {campaign.description && (
                  <p className="text-xs text-gray-500 mb-3 line-clamp-2">{campaign.description}</p>
                )}

                <div className="flex items-center gap-3 flex-wrap">
                  {(campaign.start_date || campaign.end_date) && (
                    <span className="flex items-center gap-1 text-xs text-gray-400">
                      <Calendar className="w-3 h-3" />
                      {campaign.start_date
                        ? new Date(campaign.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                        : '—'}
                      {' → '}
                      {campaign.end_date
                        ? new Date(campaign.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                        : '—'}
                    </span>
                  )}
                  {campaign.target_platforms && campaign.target_platforms.length > 0 && (
                    <span className="flex items-center gap-1 text-xs text-gray-400">
                      <Tag className="w-3 h-3" />
                      {campaign.target_platforms.join(', ')}
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
