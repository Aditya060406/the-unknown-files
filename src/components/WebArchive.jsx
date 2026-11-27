import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  ExternalLink,
  FileDown,
  Globe,
  Home,
  Lock,
  Mail,
  MapPin,
  Newspaper,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { SUSPECT_PROFILES, WEB_ARCHIVE_DATA } from '../data/caseData';
import { soundEngine } from '../utils/soundEngine';

const PAGES = [
  { id: 'home', label: 'Home', path: '/index.html' },
  { id: 'about', label: 'About', path: '/about-organization' },
  { id: 'team', label: 'Team', path: '/leadership-team' },
  { id: 'news', label: 'News & Updates', path: '/news-bulletins' },
  { id: 'contact', label: 'Contact', path: '/contact-transparency' },
];

export default function WebArchive() {
  const [history, setHistory] = useState(['home']);
  const [interceptedLink, setInterceptedLink] = useState(null);
  const [showCertInspector, setShowCertInspector] = useState(false);

  const page = history[history.length - 1] || 'home';
  const activePageMeta = PAGES.find((p) => p.id === page) || PAGES[0];

  useEffect(() => {
    if (!interceptedLink && !showCertInspector) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setInterceptedLink(null);
        setShowCertInspector(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [interceptedLink, showCertInspector]);

  const handleNav = (id) => {
    soundEngine.playClick();
    setHistory((prev) => {
      if (prev[prev.length - 1] === id) return prev;
      return [...prev.slice(-15), id];
    });
  };

  const handleArchiveBack = () => {
    soundEngine.playClick();
    setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : ['home']));
  };

  const handleControlledLink = (label, targetUrl, context) => {
    soundEngine.playAlert();
    setInterceptedLink({ label, targetUrl, context });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono-tech text-xs uppercase tracking-wider text-slate-400">
            Captured Snapshot · November 16, 2049
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-slate-100 sm:text-3xl">
            Web Archive
          </h2>
        </div>
        <div className="rounded-md border border-slate-800 bg-[#0d1015] px-3.5 py-2 font-mono-tech text-[11px] text-slate-300">
          Sandboxed Browser · Outbound Links Intercepted
        </div>
      </div>

      {/* Realistic Browser Frame */}
      <div className="overflow-hidden rounded-xl border border-slate-700/80 bg-[#0f131a] shadow-2xl">
        {/* Browser Chrome & Back/Home Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-800 bg-[#0b0e14] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={history.length <= 1}
              onClick={handleArchiveBack}
              title="Back in Web Archive"
              className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono-tech text-xs text-slate-200 hover:border-slate-500 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back</span>
            </button>

            <button
              type="button"
              onClick={() => handleNav('home')}
              title="Archive Home"
              className="rounded border border-slate-800 bg-slate-900 p-1.5 text-slate-300 hover:border-slate-600 hover:text-white cursor-pointer"
            >
              <Home className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex flex-1 items-center gap-2 rounded-md border border-slate-700/80 bg-[#06080c] px-3 py-1.5 font-mono-tech text-xs text-slate-300 max-w-xl">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowCertInspector(true);
              }}
              title="Inspect TLS certificate"
              className="inline-flex items-center gap-1 rounded bg-emerald-950/80 px-2 py-0.5 text-[10px] text-emerald-400 border border-emerald-700/50 hover:border-emerald-400 cursor-pointer"
            >
              <Lock className="h-3 w-3" />
              <span>SSL</span>
            </button>
            <span className="truncate text-slate-300">
              https://{WEB_ARCHIVE_DATA.officialDomainNote}
              {activePageMeta.path}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowCertInspector(true);
            }}
            className="inline-flex items-center gap-1.5 rounded border border-emerald-800/60 bg-emerald-950/40 px-2.5 py-1 font-mono-tech text-[11px] text-emerald-300 hover:bg-emerald-950/70 cursor-pointer"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>View Security Seal</span>
          </button>
        </div>

        {/* Simulated Corporate Site (Clean Light Editorial Theme for Realistic Contrast!) */}
        <div className="bg-slate-50 text-slate-900">
          {/* Corporate Header */}
          <header className="border-b border-slate-200 bg-white px-6 py-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900 text-white">
                  <Globe className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                    {WEB_ARCHIVE_DATA.brandName}
                  </h3>
                  <p className="font-mono-tech text-[11px] text-slate-500">
                    Reg. {WEB_ARCHIVE_DATA.regNumber} · Est. {WEB_ARCHIVE_DATA.foundedYear} ·{' '}
                    {WEB_ARCHIVE_DATA.hqCity}
                  </p>
                </div>
              </div>

              <nav className="flex flex-wrap gap-1">
                {PAGES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleNav(p.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                      page === p.id
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </nav>
            </div>
          </header>

          {/* Corporate Page Body */}
          <div className="min-h-[460px] p-6 sm:p-8">
            {page === 'home' && (
              <div className="space-y-8">
                <div className="grid gap-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:grid-cols-2 lg:items-center">
                  <div>
                    <span className="inline-block rounded bg-slate-100 px-2.5 py-1 font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-slate-700">
                      Strategic Operations &amp; Archival Systems
                    </span>
                    <h4 className="mt-3 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                      Safeguarding Strategic Telemetry &amp; Sovereign Records Since{' '}
                      {WEB_ARCHIVE_DATA.foundedYear}
                    </h4>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      {WEB_ARCHIVE_DATA.brandName} ({WEB_ARCHIVE_DATA.regNumber}) operates high-assurance archival clusters and defense-grade biometric validation systems headquartered in {WEB_ARCHIVE_DATA.hqCity}.
                    </p>

                    <div className="mt-6 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          handleControlledLink(
                            'Access Verification Portal',
                            WEB_ARCHIVE_DATA.heroPortalLink,
                            'Homepage Hero Verification Button'
                          )
                        }
                        className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 cursor-pointer"
                      >
                        <span>Access Verification Portal</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleNav('about')}
                        className="rounded-md border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        Corporate Profile
                      </button>
                    </div>
                    <p className="mt-3 font-mono-tech text-[11px] text-slate-500">
                      Portal URL:{' '}
                      <span className="font-medium text-slate-800">
                        {WEB_ARCHIVE_DATA.heroPortalLink}
                      </span>
                    </p>
                  </div>

                  <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-950">
                    <img
                      src="/assets/abandoned-intel-facility.jpg"
                      alt="Helios-Vanguard Operations Center"
                      className="h-60 w-full object-cover"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-lg border border-slate-200 bg-white p-5">
                    <Building2 className="h-5 w-5 text-slate-700" />
                    <h5 className="mt-3 font-semibold text-slate-900">Zurich Command Hub</h5>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Registered under {WEB_ARCHIVE_DATA.regNumber} with uninterrupted operations since {WEB_ARCHIVE_DATA.foundedYear}.
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-5">
                    <ShieldCheck className="h-5 w-5 text-emerald-600" />
                    <h5 className="mt-3 font-semibold text-slate-900">Quantum-Safe Seal</h5>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Certified by TrustVault Global 512-bit verification valid through 2054.
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-5">
                    <Newspaper className="h-5 w-5 text-slate-700" />
                    <h5 className="mt-3 font-semibold text-slate-900">Nov 14 Continuity</h5>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      100% uptime verified during November 14 afternoon maintenance window.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {page === 'about' && (
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
                <h4 className="font-display text-2xl font-bold text-slate-900">
                  About {WEB_ARCHIVE_DATA.brandName}
                </h4>
                <p className="text-sm leading-relaxed text-slate-600">
                  Founded in {WEB_ARCHIVE_DATA.foundedYear} in {WEB_ARCHIVE_DATA.hqCity},{' '}
                  {WEB_ARCHIVE_DATA.brandName} (Registration ID: {WEB_ARCHIVE_DATA.regNumber}) delivers sovereign defense telemetry and biometric access infrastructure across European partner institutions.
                </p>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 font-mono-tech text-xs">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                    <span className="text-slate-500">Legal Name</span>
                    <p className="mt-1 font-semibold text-slate-900">{WEB_ARCHIVE_DATA.brandName}</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                    <span className="text-slate-500">Registry ID</span>
                    <p className="mt-1 font-semibold text-slate-900">{WEB_ARCHIVE_DATA.regNumber}</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                    <span className="text-slate-500">Founded</span>
                    <p className="mt-1 font-semibold text-slate-900">{WEB_ARCHIVE_DATA.foundedYear}</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                    <span className="text-slate-500">Headquarters</span>
                    <p className="mt-1 font-semibold text-slate-900">{WEB_ARCHIVE_DATA.hqCity}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <div className="text-xs text-slate-700">
                    Auditor Verification Gateway:
                    <span className="ml-2 font-mono-tech font-medium text-slate-900">
                      {WEB_ARCHIVE_DATA.heroPortalLink}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleControlledLink(
                        'Open Quick-Verify Portal',
                        WEB_ARCHIVE_DATA.heroPortalLink,
                        'About Page Verification Link'
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded bg-slate-900 px-3 py-1.5 font-mono-tech text-xs text-white hover:bg-slate-800 cursor-pointer"
                  >
                    <span>Verify Portal</span>
                    <ExternalLink className="h-3 w-3" />
                  </button>
                </div>
              </div>
            )}

            {page === 'team' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-display text-2xl font-bold text-slate-900">
                      Executive &amp; Audit Leadership
                    </h4>
                    <p className="mt-1 text-xs text-slate-600">
                      Published directory of senior archival personnel and compliance officers.
                    </p>
                  </div>
                  <Users className="h-6 w-6 text-slate-700" />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {SUSPECT_PROFILES.map((member) => (
                    <div
                      key={member.id}
                      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h5 className="font-display text-base font-bold text-slate-900">
                            {member.name}
                          </h5>
                          <p className="text-xs font-medium text-slate-600">{member.title}</p>
                        </div>
                        <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono-tech text-[10px] text-slate-700">
                          {member.badgeId}
                        </span>
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-slate-600">
                        {member.bio}
                      </p>
                      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 font-mono-tech text-[10px] text-slate-500">
                        <span>Issued: {member.issuedDate}</span>
                        <span>Node: {member.assignedNode}</span>
                        <span className="col-span-2">Edu: {member.education}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {page === 'news' && (
              <div className="space-y-4">
                <h4 className="font-display text-2xl font-bold text-slate-900">
                  News &amp; Operational Bulletins
                </h4>
                <div className="space-y-4">
                  {WEB_ARCHIVE_DATA.newsPosts.map((post) => (
                    <article
                      key={post.id}
                      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[11px]">
                        <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                          {post.tag}
                        </span>
                        <span className="text-slate-500">{post.date}</span>
                      </div>
                      <h5 className="mt-3 font-display text-lg font-bold text-slate-900">
                        {post.title}
                      </h5>
                      <p className="mt-1 text-xs text-slate-500">By {post.author}</p>
                      <p className="mt-3 text-sm leading-relaxed text-slate-700">
                        {post.body}
                      </p>
                      {post.hasAuditLink && (
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                          <span className="font-mono-tech text-xs text-slate-700">
                            Attachment: Q4 Compliance Audit PDF Mirror
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleControlledLink(
                                'Download Q4 Compliance Audit (PDF)',
                                WEB_ARCHIVE_DATA.externalMirrorUrl,
                                'News Bulletin Compliance Mirror Link'
                              )
                            }
                            className="inline-flex items-center gap-1.5 rounded bg-slate-900 px-3 py-1.5 font-mono-tech text-xs text-white hover:bg-slate-800 cursor-pointer"
                          >
                            <FileDown className="h-3.5 w-3.5" />
                            <span>Download PDF Mirror</span>
                          </button>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            )}

            {page === 'contact' && (
              <div className="grid gap-6 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                  <h4 className="font-display text-2xl font-bold text-slate-900">
                    Contact &amp; Public Transparency
                  </h4>
                  <div className="space-y-3 text-xs text-slate-600">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 text-slate-700" />
                      <span>
                        Headquarters: Bahnhofstrasse 88, 8001 {WEB_ARCHIVE_DATA.hqCity}
                      </span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Mail className="mt-0.5 h-4 w-4 text-slate-700" />
                      <span>Public Desk: contact@{WEB_ARCHIVE_DATA.officialDomainNote}</span>
                    </div>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                    <p className="font-mono-tech text-xs font-semibold text-slate-900">
                      Public Transparency File Mirror
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      Download the November 14 archival integrity packet directly from our backup relay:
                    </p>
                    <p className="mt-2 break-all font-mono-tech text-[11px] text-slate-800">
                      {WEB_ARCHIVE_DATA.externalMirrorUrl}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        handleControlledLink(
                          'Public Transparency File Mirror',
                          WEB_ARCHIVE_DATA.externalMirrorUrl,
                          'Contact Page Mirror Download'
                        )
                      }
                      className="mt-3 inline-flex items-center gap-2 rounded bg-slate-900 px-3 py-2 font-mono-tech text-xs text-white hover:bg-slate-800 cursor-pointer"
                    >
                      <FileDown className="h-3.5 w-3.5" />
                      <span>Request Mirror Package</span>
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-emerald-700">
                      <ShieldCheck className="h-6 w-6" />
                      <span className="font-mono-tech text-xs font-bold tracking-wider">
                        PORTAL SECURITY VERIFICATION
                      </span>
                    </div>
                    <p className="mt-4 font-mono-tech text-sm font-semibold text-slate-900">
                      {WEB_ARCHIVE_DATA.securityBadgeClaim}
                    </p>
                    <p className="mt-2 text-xs text-slate-600">
                      All communications on this archived portal are certified by TrustVault Global through 2054.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setShowCertInspector(true);
                    }}
                    className="mt-6 inline-flex items-center justify-center gap-2 rounded-md border border-emerald-700 bg-emerald-700 px-4 py-2.5 font-mono-tech text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    <span>Inspect Certificate Details</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Corporate Footer */}
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-6 py-4 font-mono-tech text-[11px] text-slate-500">
            <span>
              © {WEB_ARCHIVE_DATA.foundedYear}–2049 {WEB_ARCHIVE_DATA.brandName} ·{' '}
              {WEB_ARCHIVE_DATA.regNumber} · {WEB_ARCHIVE_DATA.hqCity}
            </span>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowCertInspector(true);
              }}
              className="font-medium text-emerald-700 hover:underline cursor-pointer"
            >
              {WEB_ARCHIVE_DATA.securityBadgeClaim}
            </button>
          </footer>
        </div>
      </div>

      {/* Controlled External Link Interception Modal */}
      <AnimatePresence>
        {interceptedLink && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            onClick={() => setInterceptedLink(null)}
          >
            <motion.div
              initial={{ scale: 0.96 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="intel-panel-red w-full max-w-lg rounded-xl p-6"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5 text-red-400">
                  <AlertTriangle className="h-5 w-5" />
                  <h4 className="font-mono-tech text-sm font-bold tracking-wider">
                    OUTBOUND NAVIGATION INTERCEPTED
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setInterceptedLink(null)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 text-xs text-slate-300">
                External links are sandboxed inside the archive viewer. Inspect the exact destination captured below:
              </p>
              <div className="mt-4 space-y-2 rounded-lg border border-slate-800 bg-black/70 p-4 font-mono-tech text-xs">
                <div>
                  <span className="text-slate-500">Source: </span>
                  <span className="text-slate-200">{interceptedLink.context}</span>
                </div>
                <div>
                  <span className="text-slate-500">Label: </span>
                  <span className="text-slate-200">{interceptedLink.label}</span>
                </div>
                <div>
                  <span className="text-slate-500">Target URL: </span>
                  <span className="break-all font-bold text-amber-300">
                    {interceptedLink.targetUrl}
                  </span>
                </div>
              </div>
              <div className="mt-5 text-right">
                <button
                  type="button"
                  onClick={() => setInterceptedLink(null)}
                  className="rounded-md border border-slate-700 bg-slate-900 px-4 py-2 font-mono-tech text-xs text-white hover:border-slate-500 cursor-pointer"
                >
                  ← Back to Archive
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TLS Certificate Modal */}
      <AnimatePresence>
        {showCertInspector && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            onClick={() => setShowCertInspector(false)}
          >
            <motion.div
              initial={{ scale: 0.96 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="intel-panel w-full max-w-lg rounded-xl border border-slate-700 p-6"
            >
              <div className="flex items-start justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2 font-mono-tech text-sm font-bold text-white">
                  <Lock className="h-4 w-4 text-amber-400" />
                  <span>X.509 Certificate Inspector</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCertInspector(false)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-2.5 font-mono-tech text-xs">
                <div className="rounded border border-slate-800 bg-black/60 p-3">
                  <span className="text-slate-500">Displayed Seal: </span>
                  <span className="text-emerald-300">
                    {WEB_ARCHIVE_DATA.securityBadgeClaim}
                  </span>
                </div>
                <div className="rounded border border-slate-800 bg-black/60 p-3 space-y-1.5">
                  <div>
                    <span className="text-slate-500">Common Name (CN): </span>
                    <span className="text-amber-300">localhost.internal</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Issuer: </span>
                    <span className="text-slate-200">Self-Signed Root Authority</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Signature Algorithm: </span>
                    <span className="text-slate-200">sha1WithRSAEncryption</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Validity: </span>
                    <span className="text-red-400">2045-03-12 → 2047-03-12 (EXPIRED)</span>
                  </div>
                </div>
              </div>
              <div className="mt-5 text-right">
                <button
                  type="button"
                  onClick={() => setShowCertInspector(false)}
                  className="rounded-md border border-slate-700 bg-slate-900 px-4 py-2 font-mono-tech text-xs text-white hover:border-slate-500 cursor-pointer"
                >
                  ← Back to Archive
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
