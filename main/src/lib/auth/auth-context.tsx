'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { createClient } from '@/lib/auth/client'
import type { User, Session } from '@supabase/supabase-js'
import type { Database } from '@/lib/auth/database.types'

type SupabaseAuthState = {
  session: Session | null
  user: User | null
  loading: boolean
}

type SupabaseAuthProviderProps = {
  children: React.ReactNode
}

export const AuthContext = createContext<SupabaseAuthState>({
  session: null,
  user: null,
  loading: true,
})

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

function AuthProvider({ children }: SupabaseAuthProviderProps) {
  const [authState, setAuthState] = useState<SupabaseAuthState>({
    session: null,
    user: null,
    loading: true,
  })

  useEffect(() => {
    const supabase = createClient()

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setAuthState({
        session,
        user: session?.user ?? null,
        loading: false,
      })
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthState({
        session,
        user: session?.user ?? null,
        loading: false,
      })
    })

    return () => subscription.unsubscribe()
  }, [])

  return (
    <AuthContext.Provider value={authState}>
      {children}
    </AuthContext.Provider>
  )
}

export { AuthProvider }
