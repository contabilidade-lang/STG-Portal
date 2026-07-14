import React from 'react'

type IconName =
  | 'dashboard' | 'quote' | 'policy' | 'endorsement' | 'claim' | 'renewal'
  | 'money' | 'commission' | 'invoice' | 'product' | 'truck' | 'shield'
  | 'heart' | 'users' | 'settings' | 'chevronRight' | 'chevronDown' | 'chevronLeft'
  | 'search' | 'bell' | 'plus' | 'filter' | 'download' | 'eye' | 'edit'
  | 'more' | 'check' | 'x' | 'arrowUp' | 'arrowDown' | 'arrowRight'
  | 'calendar' | 'building' | 'mail' | 'phone' | 'file' | 'alert' | 'clock'
  | 'save' | 'print' | 'link' | 'sparkle' | 'trend' | 'map' | 'package'
  | 'warning' | 'verified' | 'logout' | 'upload' | 'copy'

interface IconProps {
  name: IconName
  size?: number
  className?: string
  style?: React.CSSProperties
}

const paths: Record<string, React.ReactNode> = {
  dashboard: <><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></>,
  quote: <><path d="M4 4h12l4 4v12H4z"/><path d="M16 4v4h4"/><path d="M8 12h8M8 16h6"/></>,
  policy: <><path d="M6 2h9l5 5v15H6z"/><path d="M15 2v5h5"/><path d="M9 13l2 2 4-4"/></>,
  endorsement: <><path d="M4 20h16"/><path d="M14 4l4 4-10 10H4v-4z"/></>,
  claim: <><path d="M12 3l9 4v6c0 5-4 8-9 8s-9-3-9-8V7z"/><path d="M12 8v4M12 15.5v.5"/></>,
  renewal: <><path d="M4 12a8 8 0 0 1 14-5.3M20 4v4h-4"/><path d="M20 12a8 8 0 0 1-14 5.3M4 20v-4h4"/></>,
  money: <><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 10v.01M18 14v.01"/></>,
  commission: <><path d="M3 3h18M6 3v18M18 3v18M3 21h18"/><path d="M9 12l2 2 4-5"/></>,
  invoice: <><path d="M6 2h9l5 5v15H6z"/><path d="M10 12h6M10 16h4M10 8h2"/></>,
  product: <><path d="M12 2l9 4.5v11L12 22 3 17.5v-11z"/><path d="M3 6.5l9 4.5 9-4.5M12 11v11"/></>,
  truck: <><rect x="1" y="6" width="14" height="10" rx="1"/><path d="M15 9h4l3 3v4h-7z"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/></>,
  shield: <><path d="M12 2l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V5z"/></>,
  heart: <><path d="M12 21s-8-5-8-11a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-8 11-8 11h-2z"/></>,
  users: <><circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-7 7-7s7 3 7 7"/><circle cx="17" cy="7" r="3"/><path d="M22 20c0-3-2-5-5-5"/></>,
  settings: <><circle cx="12" cy="12" r="3"/><path d="M20 12a8 8 0 0 0-.2-1.8l2-1.5-2-3.4-2.4.8a8 8 0 0 0-3-1.8L14 2h-4l-.4 2.3a8 8 0 0 0-3 1.8l-2.4-.8-2 3.4 2 1.5A8 8 0 0 0 4 12c0 .6.1 1.2.2 1.8l-2 1.5 2 3.4 2.4-.8a8 8 0 0 0 3 1.8L10 22h4l.4-2.3a8 8 0 0 0 3-1.8l2.4.8 2-3.4-2-1.5A8 8 0 0 0 20 12z"/></>,
  chevronRight: <path d="M9 6l6 6-6 6"/>,
  chevronDown: <path d="M6 9l6 6 6-6"/>,
  chevronLeft: <path d="M15 6l-6 6 6 6"/>,
  search: <><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></>,
  bell: <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 21a2 2 0 0 0 4 0"/></>,
  plus: <><path d="M12 5v14M5 12h14"/></>,
  filter: <><path d="M4 5h16l-6 8v6l-4-2v-4z"/></>,
  download: <><path d="M12 3v13M6 12l6 6 6-6"/><path d="M4 21h16"/></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></>,
  edit: <><path d="M14 4l4 4-10 10H4v-4z"/><path d="M13 5l4 4"/></>,
  more: <><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></>,
  check: <path d="M4 12l5 5 11-11"/>,
  x: <><path d="M6 6l12 12M18 6L6 18"/></>,
  arrowUp: <><path d="M12 20V4M5 11l7-7 7 7"/></>,
  arrowDown: <><path d="M12 4v16M5 13l7 7 7-7"/></>,
  arrowRight: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></>,
  building: <><rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 8h.01M14 8h.01M9 12h.01M14 12h.01M9 16h.01M14 16h.01"/></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></>,
  phone: <path d="M4 5c0-1 1-2 2-2h2l2 5-3 2c1 2 3 4 5 5l2-3 5 2v2c0 1-1 2-2 2h-1C9 18 4 13 4 6z"/>,
  file: <><path d="M6 2h9l5 5v15H6z"/><path d="M15 2v5h5"/></>,
  alert: <><path d="M12 2l10 18H2z"/><path d="M12 9v5M12 17v.01"/></>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  save: <><path d="M4 3h13l4 4v14H4z"/><path d="M7 3v5h10V3M7 16h10v5H7z"/></>,
  print: <><rect x="6" y="3" width="12" height="6"/><rect x="6" y="15" width="12" height="6"/><path d="M6 15H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/></>,
  link: <><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></>,
  sparkle: <><path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><path d="M19 15l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/></>,
  trend: <><path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/></>,
  map: <><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/></>,
  package: <><path d="M12 2l9 4.5v11L12 22 3 17.5v-11z"/><path d="M3 6.5l9 4.5 9-4.5M12 11v11M7.5 4l9 4.5"/></>,
  warning: <><circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16v.01"/></>,
  verified: <><path d="M12 2l3 2 3-.5 1.5 3 3 1.5-.5 3 2 3-2 3 .5 3-3 1.5-1.5 3-3-.5-3 2-3-2-3 .5-1.5-3-3-1.5.5-3-2-3 2-3-.5-3 3-1.5L9 4z"/><path d="M8 12l3 3 5-6"/></>,
  logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16,17 21,12 16,7"/><line x1="21" y1="12" x2="9" y2="12"/></>,
  upload: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17,8 12,3 7,8"/><line x1="12" y1="3" x2="12" y2="15"/></>,
  copy: <><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></>,
}

export function Icon({ name, size = 16, className, style }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      width={size}
      height={size}
      className={className}
      style={style}
    >
      {paths[name] || null}
    </svg>
  )
}
