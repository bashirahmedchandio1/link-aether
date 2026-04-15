'use server'

import { createClient } from '@/lib/auth/server'
import { createAdminClient } from '@/lib/auth/admin'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { sendOtpEmail, sendWelcomeEmail } from '@/lib/email/resend'
import { createHash, randomInt } from 'crypto'

// ─── Email / Password ────────────────────────────────────────────────────────

export async function signIn(formData: { email: string; password: string }) {
  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email: formData.email,
    password: formData.password,
  })

  if (error) return { error: error.message }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}

export async function signUp(formData: { email: string; password: string }) {
  const supabase = await createClient()

  const { error } = await supabase.auth.signUp({
    email: formData.email,
    password: formData.password,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/api/auth/callback`,
    },
  })

  if (error) return { error: error.message }

  // Fire welcome email (best-effort — don't fail signup if it errors)
  await sendWelcomeEmail(formData.email).catch(() => null)

  return { success: true }
}

export async function signOut() {
  const supabase = await createClient()
  const { error } = await supabase.auth.signOut()
  if (error) throw new Error(error.message)
  revalidatePath('/', 'layout')
  redirect('/login')
}

export async function signInWithGoogle() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/api/auth/callback`,
    },
  })

  if (error) return { error: error.message }
  if (data.url) redirect(data.url)
}

// ─── OTP via Resend ───────────────────────────────────────────────────────────

function hashCode(code: string): string {
  return createHash('sha256').update(code).digest('hex')
}

export async function sendOtp(email: string) {
  const admin = createAdminClient()

  // Delete any existing codes for this email
  await admin.from('otp_codes').delete().eq('email', email)

  // Generate 6-digit code
  const code = randomInt(100000, 999999).toString()
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString() // 10 min

  const { error: insertError } = await admin.from('otp_codes').insert({
    email,
    code_hash: hashCode(code),
    expires_at: expiresAt,
  })

  if (insertError) return { error: 'Failed to create OTP. Please try again.' }

  // Send email via Resend
  const { error: emailError } = await sendOtpEmail(email, code)

  if (emailError) {
    // Clean up code if email failed
    await admin.from('otp_codes').delete().eq('email', email)
    return { error: 'Failed to send email. Please try again.' }
  }

  return { success: true }
}

export async function verifyOtp(email: string, code: string) {
  const admin = createAdminClient()

  const { data: otpRow, error: fetchError } = await admin
    .from('otp_codes')
    .select('*')
    .eq('email', email)
    .eq('code_hash', hashCode(code))
    .gt('expires_at', new Date().toISOString())
    .single()

  if (fetchError || !otpRow) {
    return { error: 'Invalid or expired code. Please try again.' }
  }

  // Delete the used code
  await admin.from('otp_codes').delete().eq('id', otpRow.id)

  // Generate a magic link to establish session
  const { data: linkData, error: linkError } = await admin.auth.admin.generateLink({
    type: 'magiclink',
    email,
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/api/auth/callback`,
    },
  })

  if (linkError || !linkData?.properties?.action_link) {
    return { error: 'Could not create session. Please try again.' }
  }

  redirect(linkData.properties.action_link)
}

export async function getSession() {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()
  return session
}

export async function getUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  return user
}
