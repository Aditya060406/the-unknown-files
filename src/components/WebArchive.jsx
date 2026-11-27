import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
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
  { id: 'news', label: 'News', path: '/news-bulletins' },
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
      <div className="page-head">
        <div>
          <h2>Web Archive</h2>
          <p>Saved copy from November 16, 2049. The viewer blocks all external links.</p>
        </div>
      </div>

      <div className="panel overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-line bg-sunken px-3 py-2">
          <button type="button" disabled={history.length <= 1} onClick={handleArchiveBack} className="btn">
            <ArrowLeft />
            <span>Back</span>
          </button>
          <button type="button" onClick={() => handleNav('home')} aria-label="Open the saved home page" className="btn">
            <Home />
          </button>
          <p className="min-w-0 flex-1 truncate rounded border border-line bg-sheet px-3 py-1.5 font-mono text-xs text-ink-2">
            https://{WEB_ARCHIVE_DATA.officialDomainNote}
            {activePageMeta.path}
          </p>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowCertInspector(true);
            }}
            className="btn"
          >
            <Lock />
            <span>Certificate</span>
          </button>
        </div>

        {/* Simulated Corporate Site (Clean Light Editorial Theme for Realistic Contrast!) */}
        <div className="bg-slate-50 text-slate-900">
          {/* Corporate Header */}
          <header className="border-b border-slate-200 bg-white px-6 py-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#13233f] text-white">
                  <Globe className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-serif text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                    {WEB_ARCHIVE_DATA.brandName}
                  </h3>
                  <p className="font-mono text-[11px] text-slate-500">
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
                        ? 'bg-[#13233f] text-white'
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
                    <span className="inline-block rounded bg-slate-100 px-2.5 py-1 font-mono text-[10px] font-semibold text-slate-700">
                      Strategic operations and archive systems
                    </span>
                    <h4 className="mt-3 font-serif text-2xl font-bold text-slate-900 sm:text-3xl">
                      We protect strategic telemetry and sovereign records since{' '}
                      {WEB_ARCHIVE_DATA.foundedYear}
                    </h4>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      {WEB_ARCHIVE_DATA.brandName} ({WEB_ARCHIVE_DATA.regNumber}) operates secure archive clusters and defense-grade biometric systems. Our headquarters are in {WEB_ARCHIVE_DATA.hqCity}.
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
                        className="inline-flex items-center gap-2 rounded-md bg-[#13233f] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 cursor-pointer"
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
                    <p className="mt-3 font-mono text-[11px] text-slate-500">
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
                      Registered under {WEB_ARCHIVE_DATA.regNumber} with operation without interruption since {WEB_ARCHIVE_DATA.foundedYear}.
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-5">
                    <ShieldCheck className="h-5 w-5 text-emerald-600" />
                    <h5 className="mt-3 font-semibold text-slate-900">Quantum-Safe Seal</h5>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      TrustVault Global certifies our 512-bit verification. It is valid through 2054.
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-5">
                    <Newspaper className="h-5 w-5 text-slate-700" />
                    <h5 className="mt-3 font-semibold text-slate-900">Nov 14 Continuity</h5>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      We verified 100% uptime during maintenance on the afternoon of November 14.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {page === 'about' && (
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
                <h4 className="font-serif text-2xl font-bold text-slate-900">
                  About {WEB_ARCHIVE_DATA.brandName}
                </h4>
                <p className="text-sm leading-relaxed text-slate-600">
                  Founded in {WEB_ARCHIVE_DATA.foundedYear} in {WEB_ARCHIVE_DATA.hqCity},{' '}
                  {WEB_ARCHIVE_DATA.brandName} (Registration ID: {WEB_ARCHIVE_DATA.regNumber}) supplies sovereign defense telemetry and biometric access systems to European partner institutions.
                </p>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 font-mono text-xs">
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
                    Verification gateway for auditors:
                    <span className="ml-2 font-mono font-medium text-slate-900">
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
                    className="inline-flex items-center gap-1.5 rounded bg-[#13233f] px-3 py-1.5 font-mono text-xs text-white hover:bg-slate-800 cursor-pointer"
                  >
                    <span>Verify portal</span>
                    <ExternalLink className="h-3 w-3" />
                  </button>
                </div>
              </div>
            )}

            {page === 'team' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-serif text-2xl font-bold text-slate-900">
                      Executive and audit leaders
                    </h4>
                    <p className="mt-1 text-xs text-slate-600">
                      Public list of senior archive staff and compliance officers.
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
                          <h5 className="font-serif text-base font-bold text-slate-900">
                            {member.name}
                          </h5>
                          <p className="text-xs font-medium text-slate-600">{member.title}</p>
                        </div>
                        <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[10px] text-slate-700">
                          {member.badgeId}
                        </span>
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-slate-600">
                        {member.bio}
                      </p>
                      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 font-mono text-[10px] text-slate-500">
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
                <h4 className="font-serif text-2xl font-bold text-slate-900">
                  News and operation bulletins
                </h4>
                <div className="space-y-4">
                  {WEB_ARCHIVE_DATA.newsPosts.map((post) => (
                    <article
                      key={post.id}
                      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                        <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                          {post.tag}
                        </span>
                        <span className="text-slate-500">{post.date}</span>
                      </div>
                      <h5 className="mt-3 font-serif text-lg font-bold text-slate-900">
                        {post.title}
                      </h5>
                      <p className="mt-1 text-xs text-slate-500">By {post.author}</p>
                      <p className="mt-3 text-sm leading-relaxed text-slate-700">
                        {post.body}
                      </p>
                      {post.hasAuditLink && (
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                          <span className="font-mono text-xs text-slate-700">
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
                            className="inline-flex items-center gap-1.5 rounded bg-[#13233f] px-3 py-1.5 font-mono text-xs text-white hover:bg-slate-800 cursor-pointer"
                          >
                            <FileDown className="h-3.5 w-3.5" />
                            <span>Download PDF mirror</span>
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
                  <h4 className="font-serif text-2xl font-bold text-slate-900">
                    Contact and public transparency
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
                    <p className="font-mono text-xs font-semibold text-slate-900">
                      Public Transparency File Mirror
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      Download the November 14 archive integrity package from our backup relay:
                    </p>
                    <p className="mt-2 break-all font-mono text-[11px] text-slate-800">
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
                      className="mt-3 inline-flex items-center gap-2 rounded bg-[#13233f] px-3 py-2 font-mono text-xs text-white hover:bg-slate-800 cursor-pointer"
                    >
                      <FileDown className="h-3.5 w-3.5" />
                      <span>Request mirror package</span>
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-emerald-700">
                      <ShieldCheck className="h-6 w-6" />
                      <span className="font-mono text-xs font-bold tracking-wider">
                        Portal security verification
                      </span>
                    </div>
                    <p className="mt-4 font-mono text-sm font-semibold text-slate-900">
                      {WEB_ARCHIVE_DATA.securityBadgeClaim}
                    </p>
                    <p className="mt-2 text-xs text-slate-600">
                      TrustVault Global certifies all messages on this portal through 2054.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setShowCertInspector(true);
                    }}
                    className="mt-6 inline-flex items-center justify-center gap-2 rounded-md border border-emerald-700 bg-emerald-700 px-4 py-2.5 font-mono text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    <span>Show certificate details</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Corporate Footer */}
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-6 py-4 font-mono text-[11px] text-slate-500">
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

      <AnimatePresence>
        {interceptedLink && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="scrim"
            onClick={() => setInterceptedLink(null)}
          >
            <div role="dialog" aria-modal="true" aria-label="Blocked link" onClick={(e) => e.stopPropagation()} className="dialog max-w-lg">
              <div className="panel-head">
                <h4>External link blocked</h4>
                <button type="button" onClick={() => setInterceptedLink(null)} aria-label="Close" className="btn">
                  <X />
                </button>
              </div>
              <p className="p-4 text-sm text-ink-2">The viewer did not open this link. These are the captured details.</p>
              <dl className="fields border-y border-line">
                <div><dt>Link source</dt><dd>{interceptedLink.context}</dd></div>
                <div><dt>Link text</dt><dd>{interceptedLink.label}</dd></div>
                <div><dt>Link target</dt><dd className="font-mono !text-[13px]">{interceptedLink.targetUrl}</dd></div>
              </dl>
              <div className="p-4 text-right">
                <button type="button" onClick={() => setInterceptedLink(null)} className="btn btn-primary">
                  Return to the archive
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCertInspector && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="scrim"
            onClick={() => setShowCertInspector(false)}
          >
            <div role="dialog" aria-modal="true" aria-label="Certificate details" onClick={(e) => e.stopPropagation()} className="dialog max-w-lg">
              <div className="panel-head">
                <h4>Certificate details</h4>
                <button type="button" onClick={() => setShowCertInspector(false)} aria-label="Close" className="btn">
                  <X />
                </button>
              </div>
              <dl className="fields border-b border-line">
                <div><dt>Seal shown</dt><dd className="font-mono !text-[13px]">{WEB_ARCHIVE_DATA.securityBadgeClaim}</dd></div>
                <div><dt>Common name</dt><dd className="font-mono !text-[13px]">localhost.internal</dd></div>
                <div><dt>Issuer</dt><dd className="font-mono !text-[13px]">Self-Signed Root Authority</dd></div>
                <div><dt>Signature algorithm</dt><dd className="font-mono !text-[13px]">sha1WithRSAEncryption</dd></div>
                <div><dt>Validity</dt><dd className="font-mono !text-[13px]">2045-03-12 → 2047-03-12 (EXPIRED)</dd></div>
              </dl>
              <div className="p-4 text-right">
                <button type="button" onClick={() => setShowCertInspector(false)} className="btn btn-primary">
                  Return to the archive
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
