import Link from 'next/link'
import { Logo } from './Logo'
import { LanguageSwitcher } from './LanguageSwitcher'
import { MobileNav } from './MobileNav'
import { cn } from '@/lib/utils'
import { SmartNavLink } from './SmartNavLink'
import { AuthButton } from './AuthButton'
import { getT } from '@/lib/i18n/translations'
import { NotificationBell } from './NotificationBell'

interface HeaderProps {
  locale: string
}

export function Header({ locale }: HeaderProps) {
  const T = getT(locale)
  const isHe = locale === 'he'

  const navLinks = [
    { href: `/${locale}`,          label: isHe ? 'דף הבית'   : 'Home' },
    { href: `/${locale}/personal`, label: isHe ? 'אזור אישי' : 'Personal Area' },
    { href: `/${locale}/contact`,  label: isHe ? 'צור קשר'   : 'Contact Us' },
    { href: `/${locale}/about`,    label: isHe ? 'אודות'      : 'About Us' },
    { href: `/${locale}/terms`,    label: isHe ? 'תקנון'      : 'Terms of Use' },
  ]

  return (
    // A calm bar across the page with a thin line under it (no floating pill, no shadow).
    <header className="sticky top-0 z-30 bg-sand/95 backdrop-blur-sm border-b border-navy-100">
      <div className="max-w-6xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-1.5 sm:gap-3">

        {/* Logo */}
        <Link href={`/${locale}`} className="shrink-0 block h-12 w-24 overflow-hidden rounded-xl [&_div]:h-full [&_img]:h-full [&_img]:w-full">
          <Logo size="sm" />
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden md:flex items-center gap-1 flex-1 justify-center">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'px-3 lg:px-4 py-2 rounded-full text-sm font-medium text-navy-800 whitespace-nowrap',
                'hover:bg-white transition-colors duration-150',
              )}
            >
              {link.label}
            </Link>
          ))}
          <SmartNavLink
            locale={locale}
            className={cn('px-3 lg:px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap text-white bg-burgundy-500 hover:bg-burgundy-600 transition-colors duration-150')}
          />
        </nav>

        {/* Controls */}
        <div className="flex items-center gap-1 sm:gap-2">
          <NotificationBell locale={locale} />
          <LanguageSwitcher locale={locale} />

          {/* Sign in / "My area" — desktop only */}
          <AuthButton
            locale={locale}
            fallbackLabel={isHe ? 'כניסה' : 'Sign in'}
            className="hidden md:flex h-11 items-center whitespace-nowrap px-5 lg:px-6 rounded-full bg-burgundy-500 text-white
              text-sm font-bold hover:bg-burgundy-600 transition-colors duration-150"
          />

          {/* Hamburger — mobile only */}
          <MobileNav locale={locale} />
        </div>

      </div>
    </header>
  )
}
