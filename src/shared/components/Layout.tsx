import React, { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Map,
  TreePine,
  Droplets,
  Sprout,
  Wallet,
  Send,
  Menu,
  X,
  ChevronDown,
  LogOut,
  User,
  Users,
  Target,
  Leaf,
  Bug,
  FlaskConical,
  Cloud,
  ShieldAlert,
  TrendingUp,
  BarChart2,
  Wind,
  CalendarDays,
  Scissors,
  Globe2,
  Moon,
  BookOpen,
  Layers,
  Bot,
  Satellite,
  Plane,
  Bell,
  Settings,
  Radio,
} from 'lucide-react'
import { useAuthStore, useProfileStore } from '@/shared/stores'
import NotificationBell from '@/features/dashboard/components/NotificationBell'
import ProfileSwitcher from '@/features/profile/ProfileSwitcher'
import { useSelectedCrop } from '@/hooks/useSelectedCrop'
import { AIAgentPanel } from '@/features/ai'
import { ErrorBoundary, InlineErrorBoundary } from '@/shared/components/ErrorBoundary'

interface NavItem {
  to: string
  label: string
  icon: React.ReactElement
  feature?: string
  role?: string
}

interface NavGroup {
  label: string
  items: NavItem[]
}

const navGroups: NavGroup[] = [
  {
    label: 'მთავარი',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
      { to: '/alerts', label: 'შეტყობინებები', icon: <Bell className="h-4 w-4" /> },
    ],
  },
  {
    label: 'მეურნეობა',
    items: [
      { to: '/parcels', label: 'ნაკვეთები', icon: <TreePine className="h-4 w-4" /> },
      { to: '/crops', label: 'კულტურები', icon: <Leaf className="h-4 w-4" /> },
      { to: '/map', label: 'რუკა', icon: <Map className="h-4 w-4" /> },
    ],
  },
  {
    label: 'ამინდი და სატელიტი',
    items: [
      { to: '/weather', label: 'ამინდის პროგნოზი', icon: <Cloud className="h-4 w-4" /> },
      { to: '/weather-anomaly', label: 'კლიმ. ანომალია', icon: <BarChart2 className="h-4 w-4" /> },
      { to: '/ndvi-series', label: 'NDVI სერია', icon: <Globe2 className="h-4 w-4" /> },
      { to: '/fleet-health', label: 'სატელიტური მონიტ.', icon: <Satellite className="h-4 w-4" /> },
      { to: '/drone', label: 'დრონის ანალიზი', icon: <Plane className="h-4 w-4" /> },
      { to: '/stations', label: 'სადგურები', icon: <Radio className="h-4 w-4" /> },
    ],
  },
  {
    label: 'კულტურის მართვა',
    items: [
      { to: '/fertilizer', label: 'სასუქი', icon: <Sprout className="h-4 w-4" /> },
      { to: '/irrigation', label: 'მორწყვა', icon: <Droplets className="h-4 w-4" />, feature: 'irrigation' },
      { to: '/irrigation-schedule', label: 'სარწყავი გრაფიკი', icon: <CalendarDays className="h-4 w-4" />, feature: 'irrigation' },
      { to: '/spray', label: 'სპრეი / ფუნგიციდი', icon: <ShieldAlert className="h-4 w-4" />, feature: 'spray' },
      { to: '/spray-windows', label: 'სპრეის ფანჯრები', icon: <Wind className="h-4 w-4" />, feature: 'spray' },
      { to: '/moon-calendar', label: 'მთვარის კალენდარი', icon: <Moon className="h-4 w-4" /> },
      { to: '/harvest-timing', label: 'მკის დრო', icon: <Scissors className="h-4 w-4" />, feature: 'harvest_timing' },
    ],
  },
  {
    label: 'ანალიზი',
    items: [
      { to: '/recommendations', label: 'რეკომენდაციები', icon: <Target className="h-4 w-4" />, feature: 'mineral_analysis' },
      { to: '/vra-enhanced', label: 'VRA ანალიზი', icon: <Layers className="h-4 w-4" />, feature: 'mineral_analysis' },
      { to: '/soil', label: 'ნიადაგის ანალიზი', icon: <FlaskConical className="h-4 w-4" /> },
      { to: '/disease', label: 'დაავადებები', icon: <Bug className="h-4 w-4" />, feature: 'disease' },
      { to: '/yield-forecast', label: 'მოსავლიანობა', icon: <TrendingUp className="h-4 w-4" />, feature: 'yield_forecast' },
      { to: '/finances', label: 'ფინანსები', icon: <Wallet className="h-4 w-4" /> },
      { to: '/scientific', label: 'სამეცნიერო სიზუსტე', icon: <BookOpen className="h-4 w-4" /> },
    ],
  },
  {
    label: 'პარამეტრები',
    items: [
      { to: '/profile', label: 'მეურნის პროფილი', icon: <User className="h-4 w-4" /> },
      { to: '/profile-management', label: 'პროფილების მართვა', icon: <Settings className="h-4 w-4" /> },
      { to: '/telegram', label: 'Telegram', icon: <Send className="h-4 w-4" /> },
      { to: '/ai-agent', label: 'AI ასისტენტი', icon: <Bot className="h-4 w-4" /> },
      { to: '/users', label: 'მომხმარებლები', icon: <Users className="h-4 w-4" />, role: 'admin' },
    ],
  },
]

// Crop-specific navigation items
interface CropNavItem {
  to: string
  label: string
  icon: React.ReactElement
}

const cropNavItems: Record<string, CropNavItem[]> = {
  vine:      [{ to: '/crops/vine',      label: 'მიმოხილვა', icon: <LayoutDashboard className="h-4 w-4" /> }],
  hazelnut:  [{ to: '/crops/hazelnut',  label: 'მიმოხილვა', icon: <LayoutDashboard className="h-4 w-4" /> }],
  wheat:     [{ to: '/crops/wheat',     label: 'მიმოხილვა', icon: <LayoutDashboard className="h-4 w-4" /> }],
  olive:     [{ to: '/crops/olive',     label: 'მიმოხილვა', icon: <LayoutDashboard className="h-4 w-4" /> }],
  walnut:    [{ to: '/crops/walnut',    label: 'მიმოხილვა', icon: <LayoutDashboard className="h-4 w-4" /> }],
  blueberry: [{ to: '/crops/blueberry', label: 'მიმოხილვა', icon: <LayoutDashboard className="h-4 w-4" /> }],
  almond:    [{ to: '/crops/almond',    label: 'მიმოხილვა', icon: <LayoutDashboard className="h-4 w-4" /> }],
  tea:       [{ to: '/crops/tea',       label: 'მიმოხილვა', icon: <LayoutDashboard className="h-4 w-4" /> }],
  citrus:    [{ to: '/crops/citrus',    label: 'მიმოხილვა', icon: <LayoutDashboard className="h-4 w-4" /> }],
  corn:      [{ to: '/crops/corn',      label: 'მიმოხილვა', icon: <LayoutDashboard className="h-4 w-4" /> }],
  sunflower: [{ to: '/crops/sunflower', label: 'მიმოხილვა', icon: <LayoutDashboard className="h-4 w-4" /> }],
  barley:    [{ to: '/crops/barley',    label: 'მიმოხილვა', icon: <LayoutDashboard className="h-4 w-4" /> }],
  soybean:   [{ to: '/crops/soybean',   label: 'მიმოხილვა', icon: <LayoutDashboard className="h-4 w-4" /> }],
  rapeseed:  [{ to: '/crops/rapeseed',  label: 'მიმოხილვა', icon: <LayoutDashboard className="h-4 w-4" /> }],
}

// Crops with full (crop-specific) recommendation modules vs stub/alias fallback
const FULL_SUPPORT_CROPS = new Set([
  'wheat', 'corn', 'soybean', 'almond', 'vine', 'blueberry',
])
const PARTIAL_SUPPORT_CROPS = new Set([
  'barley', 'oats', 'rye', 'triticale', 'sorghum', 'maize',  // grain aliases → wheat
  'hazelnut', 'walnut',                                      // tree aliases → almond
  'sunflower', 'rapeseed', 'olive', 'citrus', 'tea',         // stubs → wheat fallback
])

// Crop display names
const cropNames: Record<string, string> = {
  vine: 'ვენახი',
  hazelnut: 'თხილი',
  olive: 'ზეთისხილი',
  walnut: 'კაკალი',
  blueberry: 'მოცვი',
  almond: 'ნუში',
  tea: 'ჩაი',
  citrus: 'ციტრუსი',
  wheat: 'ხორბალი',
  corn: 'სიმინდი',
  sunflower: 'მზესუმზირა',
  barley: 'ჭვავი',
  soybean: 'სოიო',
  rapeseed: 'კამელი',
}

function CropSidebar({
  cropId,
  onClose
}: {
  cropId: string
  onClose?: () => void
}): React.ReactElement | null {
  const items = cropNavItems[cropId]
  if (!items) return null

  const hasFullSupport = FULL_SUPPORT_CROPS.has(cropId)
  const hasPartialSupport = PARTIAL_SUPPORT_CROPS.has(cropId)

  return (
    <div className="px-3 py-2 border-t border-white/10">
      <div className="mb-2 flex items-center gap-2 px-3">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-accent font-display">
          {cropNames[cropId] || cropId}
        </p>
        {hasFullSupport && (
          <span
            className="inline-block h-1.5 w-1.5 rounded-full bg-zone-ok"
            title="სრული რეკომენდაციების მხარდაჭერა"
          />
        )}
        {hasPartialSupport && (
          <span
            className="inline-block h-1.5 w-1.5 rounded-full bg-zone-high"
            title="დროებითი რეკომენდაციები (მოდული მზადდება)"
          />
        )}
      </div>
      <ul className="flex flex-col gap-0.5">
        {items.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-accent/20 text-accent'
                    : 'text-text-secondary hover:bg-white/5 hover:text-text-primary'
                }`
              }
            >
              {item.icon}
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Sidebar({ onClose }: { onClose?: () => void }): React.ReactElement {
  const location = useLocation()
  const { crop } = useSelectedCrop()
  const { activeProfile, categories } = useProfileStore()
  const { user } = useAuthStore()
  
  // Detect if we're on a crop page from URL
  const cropMatch = location.pathname.match(/\/crops\/([^\/]+)/)
  const currentCropId = cropMatch ? cropMatch[1] : null
  
  // Use selected crop from localStorage if not on specific crop URL
  const activeCropId = currentCropId || crop

  // Get active profile's features for nav filtering
  const activeFeatures = React.useMemo(() => {
    if (!activeProfile) return null // No profile = show all items
    const cat = categories.find(c => c.key === activeProfile.profile_type_slug)
    return cat ? new Set(cat.features) : null
  }, [activeProfile, categories])

  // Filter nav groups based on active profile features and user role
  const visibleGroups = React.useMemo(() => {
    return navGroups
      .map(group => ({
        ...group,
        items: group.items.filter(item => {
          const featureOk = !item.feature || !activeFeatures || activeFeatures.has(item.feature)
          const roleOk = !item.role || user?.role === item.role
          return featureOk && roleOk
        }),
      }))
      .filter(group => group.items.length > 0)
  }, [activeFeatures, user])

  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(
    new Set(['ამინდი და სატელიტი', 'ანალიზი'])
  )

  const toggleGroup = (label: string) =>
    setCollapsedGroups(prev => {
      const next = new Set(prev)
      next.has(label) ? next.delete(label) : next.add(label)
      return next
    })

  return (
    <div className="flex h-full flex-col relative">
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-accent-dim/5 via-transparent to-transparent pointer-events-none" />

      {/* Logo */}
      <div className="relative flex h-16 items-center gap-3 border-b border-white/5 px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent-hover shadow-glow">
          <Satellite className="h-5 w-5 text-base-primary" />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-bold text-text-primary tracking-tight">AgroCareGeo</span>
          <span className="text-[10px] text-text-muted font-mono tracking-wider">COMMAND CENTER</span>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="ml-auto text-text-muted hover:text-text-primary lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
        {visibleGroups.map((group) => (
          <div key={group.label}>
            <button
              onClick={() => toggleGroup(group.label)}
              className="flex w-full items-center justify-between px-3 py-1.5 mb-1"
            >
              <span className="section-header mb-0">{group.label}</span>
              <ChevronDown
                className={`h-3 w-3 text-text-muted transition-transform duration-200 ${
                  collapsedGroups.has(group.label) ? '-rotate-90' : ''
                }`}
              />
            </button>
            {!collapsedGroups.has(group.label) && (
              <ul className="flex flex-col gap-0.5">
                {group.items.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      onClick={onClose}
                      className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                    >
                      {item.icon}
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}

        
        {/* Crop-specific submenu */}
        {activeCropId && cropNavItems[activeCropId] && (
          <CropSidebar cropId={activeCropId} onClose={onClose} />
        )}
      </nav>

      {/* Footer */}
      <div className="border-t border-white/5 px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-accent status-pulse" />
            <span className="text-xs text-text-muted">სისტემა აქტიური</span>
          </div>
          <span className="text-[10px] text-text-muted font-mono">v2.0.1</span>
        </div>
      </div>
    </div>
  )
}

const PAGE_LABELS: Record<string, string> = {
  dashboard: 'Dashboard',
  map: 'რუკა',
  crops: 'კულტურები',
  weather: 'ამინდის პროგნოზი',
  parcels: 'ნაკვეთები',
  fertilizer: 'სასუქი',
  irrigation: 'მორწყვა',
  finances: 'ფინანსები',
  telegram: 'Telegram',
  recommendations: 'რეკომენდაციები',
  'vra-enhanced': 'VRA ანალიზი',
  drone: 'დრონის ანალიზი',
  disease: 'დაავადებები',
  soil: 'ნიადაგის ანალიზი',
  spray: 'სპრეი / ფუნგიციდი',
  profile: 'მეურნის პროფილი',
  'profile-management': 'პროფილების მართვა',
  'yield-forecast': 'მოსავლიანობა',
  economics: 'ეკონომიკა',
  'spray-windows': 'სპრეის ფანჯრები',
  'irrigation-schedule': 'სარწყავი გრაფიკი',
  'harvest-timing': 'მკის დრო',
  'fleet-health': 'სატელიტური მონიტ.',
  'ndvi-series': 'NDVI სერია',
  'weather-anomaly': 'კლიმ. ანომალია',
  stations: 'სადგურები',
  'moon-calendar': 'მთვარის კალენდარი',
  scientific: 'სამეცნიერო სიზუსტე',
  alerts: 'შეტყობინებები',
  'ai-agent': 'AI ასისტენტი',
}

function PageTitle(): React.ReactElement {
  const location = useLocation()
  const segment = location.pathname.split('/').filter(Boolean)[0] || 'dashboard'
  const label = PAGE_LABELS[segment] || segment
  return (
    <div className="hidden md:flex items-center gap-2">
      <span className="font-mono text-xs text-accent/60">/</span>
      <span className="px-3 py-1 rounded-md border border-white/10 bg-bg-card/40 backdrop-blur-sm text-xs font-medium text-text-secondary tracking-wide">
        {label}
      </span>
    </div>
  )
}

export default function Layout(): React.ReactElement {
  const { user, logout } = useAuthStore()
  const { activeProfile } = useProfileStore()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const location = useLocation()
  const { crop } = useSelectedCrop()

  // Detect current crop for AI context
  const cropMatch = location.pathname.match(/\/crops\/([^\/]+)/)
  const activeCropId = cropMatch ? cropMatch[1] : (crop || null)

  return (
    <div className="relative flex h-screen overflow-hidden bg-bg-primary">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 lg:flex lg:flex-col border-r border-white/10 bg-bg-card/70 backdrop-blur-2xl shadow-2xl">
        <Sidebar />
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-[150] lg:hidden">
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="absolute left-0 top-0 h-full w-60 bg-bg-card border-r border-white/10">
            <Sidebar onClose={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Main content area */}
      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-accent/8 to-transparent" />
        {/* Header */}
        <header className="relative z-[100] flex h-16 shrink-0 items-center gap-4 border-b border-white/10 bg-bg-card/55 px-5 shadow-lg backdrop-blur-2xl">
          {/* Hamburger for mobile */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-text-secondary hover:bg-white/5 hover:text-text-primary lg:hidden transition-colors"
          >
            <Menu className="h-4 w-4" />
          </button>

          {/* Mobile logo */}
          <div className="flex items-center gap-2 lg:hidden">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent/20">
              <Satellite className="h-4 w-4 text-accent" />
            </div>
            <span className="text-sm font-bold text-text-primary">AgroCareGeo</span>
          </div>

          {/* Breadcrumb / Page title */}
          <PageTitle />

          <div className="flex-1" />

          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* Time display */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/5">
              <div className="w-1.5 h-1.5 rounded-full bg-accent status-pulse" />
              <span className="text-xs text-text-secondary font-mono">
                {new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>

            <ProfileSwitcher />

            <NotificationBell />

            {/* User menu */}
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen((p) => !p)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-text-secondary transition-all duration-200 hover:bg-white/5 hover:text-text-primary border border-transparent hover:border-white/5"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-sensor/25 to-accent/25 shadow-glow">
                  <User className="h-4 w-4 text-accent" />
                </div>
                <div className="hidden sm:flex flex-col items-start">
                  <span className="text-xs font-medium text-text-primary">
                    {user?.full_name || 'User'}
                  </span>
                  <span className="text-[10px] text-text-muted capitalize">
                    {user?.role || 'operator'}
                  </span>
                </div>
                <ChevronDown className="h-3 w-3 text-text-muted" />
              </button>

              {userMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setUserMenuOpen(false)}
                  />
                  <div className="absolute right-0 top-12 z-50 w-56 overflow-hidden rounded-2xl border border-white/10 bg-bg-card/95 shadow-2xl backdrop-blur-2xl">
                    <div className="border-b border-white/5 px-4 py-3">
                      <p className="text-sm font-medium text-text-primary">
                        {user?.full_name || 'User'}
                      </p>
                      <p className="text-xs text-text-muted font-mono mt-0.5">{user?.email}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <span className="badge badge-info text-[10px]">{user?.role || 'user'}</span>
                      </div>
                    </div>
                    <div className="p-1.5">
                      <button
                        onClick={() => {
                          setUserMenuOpen(false)
                          logout()
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-text-secondary transition-colors hover:bg-danger/10 hover:text-danger"
                      >
                        <LogOut className="h-4 w-4" />
                        გასვლა
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Page content — key forces full remount when active profile changes */}
        <main className="relative z-10 flex-1 overflow-y-auto p-5 lg:p-6">
          <ErrorBoundary key={activeProfile?.id ?? 'no-profile'}>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>

      {/* Global AI Agent floating panel */}
      <InlineErrorBoundary>
        <AIAgentPanel cropType={activeCropId} />
      </InlineErrorBoundary>
    </div>
  )
}
