import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  Building2,
  ExternalLink,
  FileDown,
  Globe,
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
  const [page, setPage] = useState('home');
  const [interceptedLink, setInterceptedLink] = useState(null);
  const [showCertInspector, setShowCertInspector] = useState(false);

  const activePageMeta = PAGES.find((p) => p.id === page) || PAGES[0];

  const handleNav = (id) => {
    soundEngine.playClick();
    setPage(id);
  };

  const handleControlledLink = (label, targetUrl, context) => {
    soundEngine.playAlert();
    setInterceptedLink({ label, targetUrl, context });
  };

  return (
    <div className="space-y-4">
      {/* Sandbox Notice Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono-tech text-xs tracking-[0.22em] text-emerald-400">
            QUARANTINED MULTIVERSE SNAPSHOT // SOVEREIGN INTERFERENCE DETECTED
          </p>
          <h2 className="metallic-text mt-1 font-display text-2xl font-bold sm:text-3xl">
            WEB ARCHIVE INSPECTOR
          </h2>
        </div>
        <div className="rounded-lg border border-emerald-800/50 bg-emerald-950/30 px-3.5 py-2 font-mono-tech text-[11px] text-emerald-200">
          CONTAINMENT SHELL ACTIVE · EXTERNAL NAVIGATION ISOLATED
        </div>
      </div>

      {/* Sandboxed Browser Chrome */}
      <div className="sovereign-panel overflow-hidden rounded-2xl">
        {/* Browser URL / SSL Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#070a12] px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
            <span className="ml-2 font-mono-tech text-[11px] text-slate-500">
              ARCHIVE-BROWSER v4.9
            </span>
          </div>

          <div className="flex flex-1 items-center gap-2 rounded-lg border border-slate-800 bg-black/70 px-3 py-1.5 font-mono-tech text-xs text-slate-300 max-w-xl">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowCertInspector(true);
              }}
              title="Click to inspect site TLS certificate"
              className="inline-flex items-center gap-1 rounded bg-emerald-950/70 px-2 py-0.5 text-[10px] text-emerald-400 border border-emerald-700/50 hover:border-emerald-400 cursor-pointer"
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
            className="inline-flex items-center gap-1.5 rounded border border-emerald-700/50 bg-emerald-950/30 px-2.5 py-1 font-mono-tech text-[10px] text-emerald-300 hover:bg-emerald-950/60 cursor-pointer"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>INSPECT SECURITY SEAL</span>
          </button>
        </div>

        {/* Simulated Corporate Website Header */}
        <header className="border-b border-slate-800/80 bg-[#0f1624] px-6 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-600 to-blue-900 text-white shadow">
                <Globe className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold tracking-wide text-white sm:text-base">
                  {WEB_ARCHIVE_DATA.brandName}
                </h3>
                <p className="font-mono-tech text-[10px] text-slate-400">
                  REG. ID: {WEB_ARCHIVE_DATA.regNumber} · EST.{' '}
                  {WEB_ARCHIVE_DATA.foundedYear} · {WEB_ARCHIVE_DATA.hqCity}
                </p>
              </div>
            </div>

            <nav className="flex flex-wrap gap-1.5">
              {PAGES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleNav(p.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                    page === p.id
                      ? 'bg-cyan-600/20 text-cyan-300 border border-cyan-500/40'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </nav>
          </div>
        </header>

        {/* Simulated Website Pages */}
        <div className="min-h-[460px] bg-gradient-to-b from-[#0c1220] to-[#080c15] p-6 sm:p-8">
          {page === 'home' && (
            <div className="space-y-8">
              <div className="grid gap-6 rounded-2xl border border-slate-800 bg-[#101829]/80 p-6 lg:grid-cols-2 lg:items-center">
                <div>
                  <span className="inline-block rounded-full border border-cyan-500/30 bg-cyan-950/50 px-3 py-1 font-mono-tech text-[10px] tracking-widest text-cyan-300">
                    GLOBAL INFRASTRUCTURE &amp; ARCHIVAL OPERATIONS
                  </span>
                  <h4 className="mt-4 font-display text-2xl font-bold text-white sm:text-3xl">
                    Safeguarding Strategic Telemetry &amp; Sovereign Records Since{' '}
                    {WEB_ARCHIVE_DATA.foundedYear}
                  </h4>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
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
                      className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-cyan-500 cursor-pointer"
                    >
                      <span>Access Verification Portal</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleNav('about')}
                      className="rounded-lg border border-slate-700 bg-slate-900/80 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:border-slate-500 cursor-pointer"
                    >
                      Inspect Corporate Charter
                    </button>
                  </div>
                  <p className="mt-3 font-mono-tech text-[11px] text-slate-400">
                    Gateway Target: <span className="text-cyan-300">{WEB_ARCHIVE_DATA.heroPortalLink}</span>
                  </p>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-700/70 bg-black">
                  <img
                    src="/assets/abandoned-intel-facility.jpg"
                    alt="Helios-Vanguard Operations Center"
                    className="h-56 w-full object-cover opacity-90"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-800 bg-[#0d1422] p-5">
                  <Building2 className="h-5 w-5 text-cyan-400" />
                  <h5 className="mt-3 font-semibold text-white">Zurich Command Hub</h5>
                  <p className="mt-1 text-xs text-slate-400">
                    Registered under {WEB_ARCHIVE_DATA.regNumber} with uninterrupted operations since {WEB_ARCHIVE_DATA.foundedYear}.
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#0d1422] p-5">
                  <ShieldCheck className="h-5 w-5 text-emerald-400" />
                  <h5 className="mt-3 font-semibold text-white">Quantum-Safe Seal</h5>
                  <p className="mt-1 text-xs text-slate-400">
                    Protected by TrustVault Global 512-bit verification valid through 2054.
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#0d1422] p-5">
                  <Newspaper className="h-5 w-5 text-cyan-400" />
                  <h5 className="mt-3 font-semibold text-white">Nov 14 Continuity</h5>
                  <p className="mt-1 text-xs text-slate-400">
                    100% uptime verified during November 14 afternoon maintenance window.
                  </p>
                </div>
              </div>
            </div>
          )}

          {page === 'about' && (
            <div className="space-y-6">
              <div className="rounded-xl border border-slate-800 bg-[#101829] p-6">
                <h4 className="font-display text-2xl font-bold text-white">
                  About {WEB_ARCHIVE_DATA.brandName}
                </h4>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  Founded in {WEB_ARCHIVE_DATA.foundedYear} in {WEB_ARCHIVE_DATA.hqCity},{' '}
                  {WEB_ARCHIVE_DATA.brandName} (Registration ID: {WEB_ARCHIVE_DATA.regNumber}) delivers sovereign defense telemetry and biometric access infrastructure across European partner institutions.
                </p>

                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 font-mono-tech text-xs">
                  <div className="rounded-lg border border-slate-800 bg-black/40 p-3">
                    <span className="text-slate-500">CORPORATE ENTITY</span>
                    <p className="mt-1 text-slate-100">{WEB_ARCHIVE_DATA.brandName}</p>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-black/40 p-3">
                    <span className="text-slate-500">REGISTRY CODE</span>
                    <p className="mt-1 text-slate-100">{WEB_ARCHIVE_DATA.regNumber}</p>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-black/40 p-3">
                    <span className="text-slate-500">ESTABLISHED</span>
                    <p className="mt-1 text-slate-100">{WEB_ARCHIVE_DATA.foundedYear}</p>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-black/40 p-3">
                    <span className="text-slate-500">HEADQUARTERS</span>
                    <p className="mt-1 text-slate-100">{WEB_ARCHIVE_DATA.hqCity}</p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-black/50 p-4">
                  <div className="text-xs text-slate-300">
                    External Staff &amp; Auditor Verification Gateway:
                    <span className="ml-2 font-mono-tech text-cyan-300">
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
                    className="inline-flex items-center gap-1.5 rounded bg-cyan-700/40 px-3 py-1.5 font-mono-tech text-xs text-cyan-200 hover:bg-cyan-700/60 cursor-pointer"
                  >
                    <span>Verify Portal</span>
                    <ExternalLink className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {page === 'team' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-display text-2xl font-bold text-white">
                    Executive &amp; Audit Leadership
                  </h4>
                  <p className="mt-1 text-xs text-slate-400">
                    Published directory of senior archival personnel and compliance officers.
                  </p>
                </div>
                <Users className="h-6 w-6 text-cyan-400" />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {SUSPECT_PROFILES.map((member) => (
                  <div
                    key={member.id}
                    className="rounded-xl border border-slate-800 bg-[#101829]/85 p-5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h5 className="font-display text-base font-bold text-white">
                          {member.name}
                        </h5>
                        <p className="text-xs text-cyan-300">{member.title}</p>
                      </div>
                      <span className="rounded border border-slate-700 bg-black/50 px-2 py-0.5 font-mono-tech text-[10px] text-slate-300">
                        {member.badgeId}
                      </span>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-slate-300">
                      {member.bio}
                    </p>
                    <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-800 pt-3 font-mono-tech text-[10px] text-slate-400">
                      <span>ISSUED: {member.issuedDate}</span>
                      <span>NODE: {member.assignedNode}</span>
                      <span className="col-span-2 text-slate-500">
                        EDU: {member.education}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {page === 'news' && (
            <div className="space-y-4">
              <h4 className="font-display text-2xl font-bold text-white">
                News &amp; Operational Bulletins
              </h4>
              <div className="space-y-4">
                {WEB_ARCHIVE_DATA.newsPosts.map((post) => (
                  <article
                    key={post.id}
                    className="rounded-xl border border-slate-800 bg-[#101829]/90 p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[11px]">
                      <span className="rounded bg-cyan-950/70 px-2 py-0.5 text-cyan-300 border border-cyan-800/50">
                        {post.tag}
                      </span>
                      <span className="text-slate-400">{post.date}</span>
                    </div>
                    <h5 className="mt-3 font-display text-lg font-bold text-white">
                      {post.title}
                    </h5>
                    <p className="mt-1 text-xs text-slate-400">By {post.author}</p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">
                      {post.body}
                    </p>
                    {post.hasAuditLink && (
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-700/70 bg-black/50 p-3">
                        <span className="font-mono-tech text-xs text-slate-300">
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
                          className="inline-flex items-center gap-1.5 rounded bg-slate-800 px-3 py-1.5 font-mono-tech text-xs text-cyan-300 hover:bg-slate-700 cursor-pointer"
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
              <div className="rounded-xl border border-slate-800 bg-[#101829] p-6 space-y-4">
                <h4 className="font-display text-2xl font-bold text-white">
                  Contact &amp; Public Transparency
                </h4>
                <div className="space-y-3 text-xs text-slate-300">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 text-cyan-400" />
                    <span>
                      Headquarters: Bahnhofstrasse 88, 8001 {WEB_ARCHIVE_DATA.hqCity}
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Mail className="mt-0.5 h-4 w-4 text-cyan-400" />
                    <span>Public Desk: contact@{WEB_ARCHIVE_DATA.officialDomainNote}</span>
                  </div>
                </div>

                <div className="rounded-lg border border-slate-700 bg-black/50 p-4">
                  <p className="font-mono-tech text-xs font-semibold text-white">
                    Public Transparency File Mirror
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Download the November 14 archival integrity packet directly from our backup relay:
                  </p>
                  <p className="mt-2 break-all font-mono-tech text-[11px] text-amber-300">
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
                    className="mt-3 inline-flex items-center gap-2 rounded bg-cyan-700/40 px-3 py-2 font-mono-tech text-xs text-cyan-200 hover:bg-cyan-700/60 cursor-pointer"
                  >
                    <FileDown className="h-3.5 w-3.5" />
                    <span>Request Mirror Package</span>
                  </button>
                </div>
              </div>

              {/* Trust Seal Card */}
              <div className="rounded-xl border border-emerald-800/50 bg-[#0d1917] p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-emerald-400">
                    <ShieldCheck className="h-6 w-6" />
                    <span className="font-mono-tech text-xs font-bold tracking-widest">
                      PORTAL SECURITY VERIFICATION
                    </span>
                  </div>
                  <p className="mt-4 font-mono-tech text-sm font-semibold text-white">
                    {WEB_ARCHIVE_DATA.securityBadgeClaim}
                  </p>
                  <p className="mt-2 text-xs text-slate-300">
                    All communications on this archived portal are certified by TrustVault Global through 2054.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setShowCertInspector(true);
                  }}
                  className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-600/60 bg-emerald-950/60 px-4 py-2.5 font-mono-tech text-xs text-emerald-200 hover:bg-emerald-900/60 cursor-pointer"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>INSPECT CERTIFICATE DETAILS</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Simulated Corporate Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 bg-[#070a12] px-6 py-4 font-mono-tech text-[11px] text-slate-400">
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
            className="text-emerald-400 hover:underline cursor-pointer"
          >
            {WEB_ARCHIVE_DATA.securityBadgeClaim}
          </button>
        </footer>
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
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="intel-panel-red w-full max-w-lg rounded-2xl p-6"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5 text-red-400">
                  <AlertTriangle className="h-5 w-5" />
                  <h4 className="font-mono-tech text-sm font-bold tracking-wider">
                    SANDBOX NAVIGATION INTERCEPTED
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
                External navigation is disabled inside the investigation archive. Inspect the exact captured URL below:
              </p>
              <div className="mt-4 space-y-2 rounded-lg border border-slate-800 bg-black/70 p-4 font-mono-tech text-xs">
                <div>
                  <span className="text-slate-500">SOURCE ELEMENT: </span>
                  <span className="text-slate-200">{interceptedLink.context}</span>
                </div>
                <div>
                  <span className="text-slate-500">LINK LABEL: </span>
                  <span className="text-slate-200">{interceptedLink.label}</span>
                </div>
                <div>
                  <span className="text-slate-500">TARGET URL: </span>
                  <span className="break-all font-bold text-amber-300">
                    {interceptedLink.targetUrl}
                  </span>
                </div>
              </div>
              <div className="mt-5 text-right">
                <button
                  type="button"
                  onClick={() => setInterceptedLink(null)}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 font-mono-tech text-xs text-white hover:border-slate-500 cursor-pointer"
                >
                  CLOSE INTERCEPTOR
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
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="intel-panel w-full max-w-lg rounded-2xl border border-slate-700 p-6"
            >
              <div className="flex items-start justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2 font-mono-tech text-sm font-bold text-white">
                  <Lock className="h-4 w-4 text-amber-400" />
                  <span>X.509 CERTIFICATE INSPECTOR</span>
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
                  <span className="text-slate-500">CLAIMED SEAL: </span>
                  <span className="text-emerald-300">
                    {WEB_ARCHIVE_DATA.securityBadgeClaim}
                  </span>
                </div>
                <div className="rounded border border-slate-800 bg-black/60 p-3 space-y-1.5">
                  <div>
                    <span className="text-slate-500">COMMON NAME (CN): </span>
                    <span className="text-amber-300">localhost.internal</span>
                  </div>
                  <div>
                    <span className="text-slate-500">ISSUER: </span>
                    <span className="text-slate-200">Self-Signed Root Authority</span>
                  </div>
                  <div>
                    <span className="text-slate-500">SIGNATURE ALGORITHM: </span>
                    <span className="text-slate-200">sha1WithRSAEncryption</span>
                  </div>
                  <div>
                    <span className="text-slate-500">VALIDITY PERIOD: </span>
                    <span className="text-red-400">2045-03-12 → 2047-03-12 (EXPIRED)</span>
                  </div>
                </div>
              </div>
              <div className="mt-5 text-right">
                <button
                  type="button"
                  onClick={() => setShowCertInspector(false)}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 font-mono-tech text-xs text-white hover:border-slate-500 cursor-pointer"
                >
                  CLOSE
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
