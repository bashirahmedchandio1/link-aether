import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement> & { className?: string }

export function GmailIcon({ className, ...props }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M44 8H4C1.8 8 0 9.8 0 12v24c0 2.2 1.8 4 4 4h40c2.2 0 4-1.8 4-4V12c0-2.2-1.8-4-4-4z" fill="#fff"/>
      <path d="M44 8H4C1.8 8 0 9.8 0 12v24c0 2.2 1.8 4 4 4h40c2.2 0 4-1.8 4-4V12c0-2.2-1.8-4-4-4z" fill="#fff"/>
      <path d="M4 12h40l-20 14L4 12z" fill="#EA4335"/>
      <path d="M0 12l24 17L48 12v24c0 2.2-1.8 4-4 4H4c-2.2 0-4-1.8-4-4V12z" fill="#34A853"/>
      <path d="M0 12l24 17L48 12" fill="none"/>
      <path d="M0 36V12l24 17L48 12v24" fill="none"/>
      <path d="M4 8C1.8 8 0 9.8 0 12v24c0 2.2 1.8 4 4 4V8z" fill="#FBBC05"/>
      <path d="M44 8c2.2 0 4 1.8 4 4v24c0 2.2-1.8 4-4 4V8z" fill="#4285F4"/>
      <path d="M0 12l4 3v18l-4 3V12z" fill="#FBBC05"/>
      <path d="M48 12l-4 3v18l4 3V12z" fill="#4285F4"/>
      <path d="M4 15l20 14 20-14V8L24 22 4 8v7z" fill="#EA4335"/>
    </svg>
  )
}

export function GoogleSheetsIcon({ className, ...props }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M29 0H9C7.34 0 6 1.34 6 3v42c0 1.66 1.34 3 3 3h30c1.66 0 3-1.34 3-3V13L29 0z" fill="#23A566"/>
      <path d="M29 0l13 13H29V0z" fill="#159E56"/>
      <path d="M14 22h20v2H14v-2zm0 5h20v2H14v-2zm0 5h14v2H14v-2z" fill="#fff"/>
      <rect x="14" y="22" width="20" height="2" fill="white" fillOpacity="0.9"/>
      <rect x="14" y="27" width="20" height="2" fill="white" fillOpacity="0.9"/>
      <rect x="14" y="32" width="14" height="2" fill="white" fillOpacity="0.9"/>
    </svg>
  )
}

export function GoogleCalendarIcon({ className, ...props }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M36 4H12C9.79 4 8 5.79 8 8v32c0 2.21 1.79 4 4 4h24c2.21 0 4-1.79 4-4V8c0-2.21-1.79-4-4-4z" fill="#fff"/>
      <path d="M36 4H12C9.79 4 8 5.79 8 8v6h32V8c0-2.21-1.79-4-4-4z" fill="#1A73E8"/>
      <path d="M8 14h32v6H8v-6z" fill="#E8F0FE"/>
      <circle cx="18" cy="8" r="2" fill="#fff"/>
      <circle cx="30" cy="8" r="2" fill="#fff"/>
      <path d="M8 20h32v24H8V20z" fill="#fff"/>
      <text x="24" y="37" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#1A73E8">31</text>
      <path d="M15 27h4v4h-4v-4zm7 0h4v4h-4v-4zm7 0h4v4h-4v-4z" fill="#E8F0FE"/>
    </svg>
  )
}

export function LinkedInIcon({ className, ...props }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <rect width="48" height="48" rx="4" fill="#0077B5"/>
      <path d="M13 19h5.5v17H13V19zm2.75-8.5a3.25 3.25 0 110 6.5 3.25 3.25 0 010-6.5zM21 19h5.3v2.3h.07c.74-1.4 2.54-2.87 5.23-2.87 5.6 0 6.6 3.68 6.6 8.47V36H33v-7.8c0-1.86-.03-4.25-2.59-4.25-2.6 0-3 2.03-3 4.12V36H21V19z" fill="#fff"/>
    </svg>
  )
}

export function InstagramIcon({ className, ...props }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <defs>
        <radialGradient id="ig-grad1" cx="19%" cy="99%" r="128%">
          <stop offset="0%" stopColor="#FFD676"/>
          <stop offset="25%" stopColor="#F2A24A"/>
          <stop offset="52%" stopColor="#EC4242"/>
          <stop offset="73%" stopColor="#C2226C"/>
          <stop offset="87%" stopColor="#9B2EA4"/>
          <stop offset="100%" stopColor="#7232BD"/>
        </radialGradient>
      </defs>
      <rect width="48" height="48" rx="12" fill="url(#ig-grad1)"/>
      <rect x="14" y="14" width="20" height="20" rx="5" stroke="#fff" strokeWidth="2.5" fill="none"/>
      <circle cx="24" cy="24" r="5.5" stroke="#fff" strokeWidth="2.5" fill="none"/>
      <circle cx="34" cy="14" r="1.5" fill="#fff"/>
    </svg>
  )
}

export function FacebookIcon({ className, ...props }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <rect width="48" height="48" rx="4" fill="#1877F2"/>
      <path d="M31.5 24H27v16h-6V24h-3.5v-6H21v-3.5C21 11.4 23 9 27.5 9H32v5.5h-3c-1.1 0-1.5.4-1.5 1.5V18h4.5l-.5 6z" fill="#fff"/>
    </svg>
  )
}

export function WhatsAppIcon({ className, ...props }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <rect width="48" height="48" rx="12" fill="#25D366"/>
      <path d="M24 8C15.16 8 8 15.16 8 24c0 2.82.74 5.47 2.04 7.78L8 40l8.46-2.02A15.93 15.93 0 0024 40c8.84 0 16-7.16 16-16S32.84 8 24 8z" fill="#25D366"/>
      <path d="M24 9.6C16.05 9.6 9.6 16.05 9.6 24c0 2.62.7 5.07 1.93 7.2l-1.73 6.4 6.54-1.71A14.39 14.39 0 0024 38.4c7.95 0 14.4-6.45 14.4-14.4S31.95 9.6 24 9.6z" fill="#fff"/>
      <path d="M19.7 15.5c-.4-1-.8-1-.98-.98l-.84.02c-.29 0-.75.1-1.15.52-.4.41-1.5 1.47-1.5 3.58 0 2.11 1.54 4.16 1.75 4.45.22.29 2.99 4.77 7.38 6.5 1.03.4 1.83.64 2.46.82.03 0 .06.01.09.01 1.03.29 1.97.25 2.71.15.83-.12 2.54-.98 2.9-1.93.35-.95.35-1.76.25-1.93-.1-.18-.38-.29-.8-.51-.42-.22-2.47-1.22-2.86-1.36-.38-.14-.66-.21-.94.22-.28.43-1.1 1.36-1.34 1.64-.25.28-.5.31-.92.1-.42-.21-1.77-.65-3.37-2.08-1.25-1.11-2.08-2.49-2.33-2.91-.24-.42-.03-.65.18-.86.19-.19.42-.5.63-.75.21-.25.28-.42.42-.7.14-.28.07-.53-.03-.75-.1-.22-.94-2.27-1.3-3.1z" fill="#25D366"/>
    </svg>
  )
}

export function GoogleIcon({ className, ...props }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="M44.5 20H24v8.5h11.8C34.7 33.9 30.1 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 5.1 29.6 3 24 3 12.4 3 3 12.4 3 24s9.4 21 21 21c10.5 0 20-7.5 20-21 0-1.3-.2-2.7-.5-4z" fill="#FBC02D"/>
      <path d="M6.3 14.7l7 5.1C15.1 16.2 19.2 13 24 13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 5.1 29.6 3 24 3c-7.7 0-14.4 4.4-17.7 11.7z" fill="#EA4335"/>
      <path d="M24 45c5.4 0 10.3-1.8 14.2-4.9l-6.6-5.5C29.5 36.4 26.9 37 24 37c-6.1 0-10.7-3.1-11.8-7.5l-7 5.4C8 41.2 15.5 45 24 45z" fill="#34A853"/>
      <path d="M44.5 20H24v8.5h11.8c-.6 2.9-2.3 5.4-4.6 7.1l6.6 5.5c4-3.7 6.2-9.3 6.2-16.1 0-1.3-.2-2.7-.5-4z" fill="#4285F4"/>
    </svg>
  )
}
