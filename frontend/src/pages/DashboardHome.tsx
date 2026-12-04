import {
  BookOpen,
  UserRound,
  Hammer,
  Sparkles,
  Users,
  BriefcaseBusiness,
  Compass,
  LayoutDashboard,
  LogOut,
  Settings,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import CarouselStacked, { type CarouselModule } from "../components/ui/carousel-07";
import Modal from "../components/Modal";
import { Button } from "../components/ui";
import { useAppContext } from "../context/AppContext";

const modules: CarouselModule[] = [
  { name: "Dashboard", path: "/dashboard/overview", icon: LayoutDashboard },
  { name: "AI Brain", path: "/ai-brain", icon: Sparkles },
  { name: "Learn", path: "/learn", icon: BookOpen },
  { name: "Grow", path: "/grow", icon: TrendingUp },
  { name: "Build", path: "/build", icon: Hammer },
  { name: "Connect", path: "/connect", icon: Users },
  { name: "Discover", path: "/discover", icon: Compass },
  { name: "Career", path: "/career", icon: BriefcaseBusiness },
  { name: "My Profile", path: "/profile", icon: UserRound },
];

export default function DashboardHome() {
  const navigate = useNavigate();
  const { student, isSettingsOpen, openSettings, closeSettings, settings, updateSettings, showToast, logout } = useAppContext();
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  function handleLogout() {
    setLogoutModalOpen(false);
    logout();
    navigate("/login");
  }

  return (
    <main className="min-h-screen bg-transparent px-5 py-6 sm:px-8 lg:px-12 lg:py-10" data-page="dashboard">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-[1440px] flex-col">
        <header className="flex items-start justify-between gap-6">
          <Link to="/dashboard" className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--color-primary)] text-sm font-bold text-white shadow-sm">S</span>
            <span><span className="block text-base font-bold tracking-tight text-[var(--color-text)]">STUDIFY</span><span className="block text-[10px] font-medium tracking-[0.18em] text-[var(--color-text-muted)]">STUDENT OS</span></span>
          </Link>
          <div className="flex items-center gap-2">
            <Link to="/profile" className="hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-sm font-medium text-[var(--color-text-secondary)] shadow-sm transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] sm:block">{student.name || "Profile"}</Link>
            <button type="button" onClick={openSettings} className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] shadow-sm transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]" aria-label="Open settings" title="Settings"><Settings size={17} /></button>
          </div>
        </header>

        <section className="flex flex-1 flex-col justify-center py-10 text-center lg:py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-primary)]">Your student operating system</p>
          <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-[var(--color-text)] sm:text-6xl">Choose where you want to make progress.</h1>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-6 text-[var(--color-text-secondary)] sm:text-base">Drag the stack or select a module to enter your workspace.</p>
          <div className="mx-auto mt-8 w-full max-w-7xl bg-transparent px-0 sm:px-4 lg:px-10">
            <CarouselStacked items={modules} activePath="/dashboard/overview" onSelect={navigate} />
          </div>
        </section>

        <footer className="flex items-center justify-between border-t border-[var(--color-border)] pt-5 text-xs text-[var(--color-text-muted)]">
          <span>One focused workspace for every study day.</span>
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => setLogoutModalOpen(true)} className="inline-flex items-center gap-1.5 font-medium text-[var(--color-text-secondary)] transition hover:text-[var(--color-danger)]" aria-label="Log out"><LogOut size={14} /> Logout</button>
          </div>
        </footer>
      </div>

      <Modal open={isSettingsOpen} onClose={closeSettings} title="Settings & Preferences">
        <div className="space-y-4">
          <p className="text-xs text-[var(--color-text-secondary)]">Manage appearance, notifications, accessibility, and privacy.</p>
          <div className="space-y-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4">
            <label className="flex items-center justify-between text-sm text-[var(--color-text)]"><span>Push Notifications</span><input type="checkbox" checked={settings.notifications} onChange={(event) => updateSettings({ notifications: event.target.checked })} className="h-4 w-4 rounded accent-[var(--color-primary)]" /></label>
            <label className="flex items-center justify-between text-sm text-[var(--color-text)]"><span>Weekly Email Digest</span><input type="checkbox" checked={settings.emailDigest} onChange={(event) => updateSettings({ emailDigest: event.target.checked })} className="h-4 w-4 rounded accent-[var(--color-primary)]" /></label>
            <label className="flex items-center justify-between text-sm text-[var(--color-text)]"><span>Reduced Motion</span><input type="checkbox" checked={settings.reducedMotion} onChange={(event) => updateSettings({ reducedMotion: event.target.checked })} className="h-4 w-4 rounded accent-[var(--color-primary)]" /></label>
            <label className="flex items-center justify-between text-sm text-[var(--color-text)]"><span>Privacy Mode</span><input type="checkbox" checked={settings.privacyMode} onChange={(event) => updateSettings({ privacyMode: event.target.checked })} className="h-4 w-4 rounded accent-[var(--color-primary)]" /></label>
          </div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="secondary" onClick={closeSettings}>Close</Button><Button onClick={() => { showToast("Settings updated"); closeSettings(); }}>Save Changes</Button></div>
        </div>
      </Modal>

      <Modal open={logoutModalOpen} onClose={() => setLogoutModalOpen(false)} title="Log out of Studify">
        <div className="space-y-4"><p className="text-sm text-[var(--color-text-secondary)]">Are you sure you want to log out? Your mock session and active progress will remain safely saved on this device.</p><div className="flex justify-end gap-2 pt-2"><Button variant="secondary" onClick={() => setLogoutModalOpen(false)}>Cancel</Button><Button onClick={handleLogout} className="bg-[var(--color-danger)] text-white hover:bg-[var(--color-danger)]">Log out</Button></div></div>
      </Modal>
    </main>
  );
}
