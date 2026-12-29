import { Home, Search, FlaskConical, TrendingUp, Syringe, Scale, Weight, BookOpen, Bone, Pill } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link, useRouterState } from '@tanstack/react-router'
import { useEffect, useRef, type ReactNode } from 'react'

type NavItem = { href: string; label: string; icon: LucideIcon }

const NAV_ITEMS: NavItem[] = [
  { href: '/drugs', label: '藥品給付查詢', icon: Search },
  { href: '/lab', label: '檢驗報告解讀', icon: FlaskConical },
  { href: '/lipid', label: '高血脂風險評估', icon: TrendingUp },
  { href: '/vaccine', label: '疫苗查詢', icon: Syringe },
  { href: '/compare', label: '藥物類別比較', icon: Scale },
  { href: '/obesity', label: '減重', icon: Weight },
  { href: '/osteoporosis', label: '骨質疏鬆', icon: Bone },
  { href: '/meds', label: '用藥整理', icon: Pill },
  { href: '/journals', label: '期刊速覽', icon: BookOpen },
]

function isReactRoute(href: string) {
  return href.startsWith('/') && !href.endsWith('.html')
}

function NavLink({
  href,
  className,
  current,
  children,
}: {
  href: string
  className: string
  current?: boolean
  children: ReactNode
}) {
  if (isReactRoute(href)) {
    return (
      <Link to={href} className={className} aria-current={current ? 'page' : undefined}>
        {children}
      </Link>
    )
  }
  return (
    <a href={href} className={className}>
      {children}
    </a>
  )
}

export function SiteNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const navRef = useRef<HTMLElement>(null)

  // 手機上選單會橫向捲動，把目前所在的項目捲到可見範圍中間
  useEffect(() => {
    const nav = navRef.current
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!nav || !active) return
    nav.scrollLeft = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2
  }, [pathname])

  return (
    <nav
      ref={navRef}
      aria-label="主選單"
      className="sticky top-0 z-50 flex overflow-x-auto border-b border-border bg-bg2 px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <NavLink
        href="/"
        className="mr-1 flex items-center gap-[7px] whitespace-nowrap border-r border-border px-4 py-2.5 pr-[18px] text-sm text-text-light no-underline transition-colors hover:text-accent"
      >
        <Home className="h-[15px] w-[15px] flex-shrink-0" strokeWidth={1.8} />
        DR. LAN
      </NavLink>
      {NAV_ITEMS.map((item) => {
        const isActive = item.href === pathname
        const Icon = item.icon
        return (
          <NavLink
            key={item.href}
            href={item.href}
            current={isActive}
            className={`flex items-center gap-[7px] whitespace-nowrap border-b-2 px-4 pt-3 pb-2.5 text-sm no-underline transition-colors ${
              isActive
                ? 'border-accent text-accent'
                : 'border-transparent text-text-muted hover:text-text'
            }`}
          >
            <Icon className="h-[15px] w-[15px] flex-shrink-0" strokeWidth={1.8} />
            {item.label}
          </NavLink>
        )
      })}
    </nav>
  )
}
