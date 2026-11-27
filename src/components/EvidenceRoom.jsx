import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  FileCode2,
  FileText,
  Lock,
  Search,
  ZoomIn,
  ZoomOut,
  X,
  ArrowRight,
} from 'lucide-react';
import { EVIDENCE_ITEMS } from '../data/caseData';
import { soundEngine } from '../utils/soundEngine';
import { EvidenceHoloOverlay } from './ForensicVisuals';

export default function EvidenceRoom({
  inspectedIds,
  findings,
  onInspect,
  initialSelectedId,
  onClearInitialSelected,
  onOpenReportFor,
}) {
  const [selectedId, setSelectedId] = useState(initialSelectedId || null);
  const [zoomed, setZoomed] = useState(false);
  const [showExif, setShowExif] = useState(false);

  useEffect(() => {
    if (initialSelectedId) {
      setSelectedId(initialSelectedId);
      onInspect(initialSelectedId);
      onClearInitialSelected?.();
    }
  }, [initialSelectedId, onInspect, onClearInitialSelected]);

  useEffect(() => {
    if (!selectedId) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setSelectedId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedId]);

  const activeItem = EVIDENCE_ITEMS.find((item) => item.id === selectedId) || null;

  const openEvidence = (id) => {
    soundEngine.playClick();
    setSelectedId(id);
    setZoomed(false);
    setShowExif(false);
    onInspect(id);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <p className="font-mono-tech text-xs uppercase tracking-wider text-slate-400">
            Case UF-047 · Recovered Digital Exhibits
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-slate-100 sm:text-3xl">
            Evidence Room
          </h2>
        </div>
        <div className="rounded-md border border-slate-800 bg-[#0d1015] px-4 py-2 font-mono-tech text-xs text-slate-300">
          Inspected: <span className="font-semibold text-emerald-400">{inspectedIds.length}</span> /{' '}
          {EVIDENCE_ITEMS.length}
        </div>
      </div>

      {/* 7 Evidence Cards Grid */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {EVIDENCE_ITEMS.map((item, idx) => {
          const isInspected = inspectedIds.includes(item.id);
          const loggedFinding = findings[item.id];
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className="intel-panel group flex flex-col overflow-hidden rounded-xl border border-slate-800 transition-colors duration-150 hover:border-red-500/45"
            >
              {/* Thumbnail header */}
              <div className="relative h-40 w-full overflow-hidden bg-slate-950">
                <img
                  src={item.previewImage}
                  alt={item.title}
                  className="h-full w-full object-cover opacity-70 transition-opacity duration-200 group-hover:opacity-85"
                />
                {item.code !== 'E-07' && <EvidenceHoloOverlay code={item.code} />}
                <div className="absolute inset-0 bg-gradient-to-t from-[#090c10] via-[#090c10]/30 to-transparent" />

                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="rounded border border-red-500/50 bg-black/80 px-2.5 py-1 font-mono-tech text-xs font-bold text-red-400">
                    {item.code}
                  </span>
                  <span className="rounded border border-slate-700 bg-black/75 px-2 py-1 font-mono-tech text-[10px] text-slate-300">
                    {item.category}
                  </span>
                </div>

                <div className="absolute top-3 right-3">
                  {loggedFinding ? (
                    <span className="inline-flex items-center gap-1 rounded border border-emerald-600/50 bg-emerald-950/80 px-2 py-1 font-mono-tech text-[10px] text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      REPORTED
                    </span>
                  ) : isInspected ? (
                    <span className="rounded border border-slate-600/60 bg-slate-900/85 px-2 py-1 font-mono-tech text-[10px] text-slate-300">
                      INSPECTED
                    </span>
                  ) : (
                    <span className="rounded border border-amber-600/50 bg-amber-950/75 px-2 py-1 font-mono-tech text-[10px] text-amber-300">
                      UNINSPECTED
                    </span>
                  )}
                </div>
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="font-display text-lg font-bold tracking-wide text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">
                    {item.shortDesc}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2 font-mono-tech text-[10px] text-slate-500">
                    <span>SRC: {item.sourceNode}</span>
                    <span>·</span>
                    <span>{item.timestamp}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openEvidence(item.id)}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900/80 px-4 py-2.5 font-mono-tech text-xs font-semibold tracking-widest text-slate-100 transition hover:border-red-500/70 hover:bg-red-950/40 cursor-pointer"
                >
                  <Eye className="h-4 w-4 text-red-400" />
                  <span>INSPECT EVIDENCE</span>
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Detailed Evidence Forensic Inspector Modal */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-md sm:p-6"
            onClick={() => setSelectedId(null)}
          >
            <motion.div
              initial={{ scale: 0.96, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="intel-panel relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-700 p-5 sm:p-8"
            >
              {/* Modal Header */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedId(null);
                    }}
                    className="mb-3 inline-flex items-center gap-1.5 rounded border border-slate-700 bg-[#10141c] px-3 py-1 font-mono-tech text-xs text-slate-300 hover:border-slate-500 hover:text-white cursor-pointer"
                  >
                    <span>← Back to Evidence Room</span>
                  </button>
                  <div className="flex flex-wrap items-center gap-2 font-mono-tech text-xs">
                    <span className="rounded border border-red-500/60 bg-red-950/60 px-2.5 py-0.5 font-bold text-red-400">
                      {activeItem.code}
                    </span>
                    <span className="text-slate-400">{activeItem.category}</span>
                    <span className="text-slate-600">·</span>
                    <span className="text-slate-400">{activeItem.timestamp}</span>
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-bold text-white">
                    {activeItem.title}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedId(null);
                  }}
                  aria-label="Close evidence view"
                  className="rounded-md border border-slate-700 bg-slate-900 p-2 text-slate-300 hover:border-red-500 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Forensic Guidance Note */}
              <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-700/40 bg-amber-950/20 p-3.5 text-xs text-amber-200/90">
                <Search className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>
                  <strong className="font-mono-tech uppercase tracking-wider">
                    INVESTIGATOR NOTE:
                  </strong>{' '}
                  {activeItem.inspectionHint}
                </span>
              </div>

              {/* Artifact-Specific Forensic Renderer */}
              <div className="mt-6 space-y-5">
                {activeItem.artifactType === 'network-capture' && (
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-emerald-800/40 bg-black/60 p-4">
                      <p className="font-mono-tech text-[11px] tracking-widest text-emerald-400">
                        AUTHENTIC INTERNAL MEMO HEADER
                      </p>
                      <dl className="mt-3 space-y-2.5 font-mono-tech text-xs">
                        {Object.entries(activeItem.artifactData.officialMemoHeader).map(
                          ([k, v]) => (
                            <div key={k} className="border-b border-slate-800/60 pb-2">
                              <dt className="text-[10px] uppercase text-slate-500">{k}</dt>
                              <dd className="mt-0.5 break-all text-slate-200">{v}</dd>
                            </div>
                          )
                        )}
                      </dl>
                    </div>

                    <div className="rounded-xl border border-slate-700/70 bg-black/60 p-4">
                      <p className="font-mono-tech text-[11px] tracking-widest text-slate-300">
                        CAPTURED ARCHIVE PORTAL REDIRECT
                      </p>
                      <dl className="mt-3 space-y-2.5 font-mono-tech text-xs">
                        {Object.entries(activeItem.artifactData.capturedRedirectPacket).map(
                          ([k, v]) => (
                            <div key={k} className="border-b border-slate-800/60 pb-2">
                              <dt className="text-[10px] uppercase text-slate-500">{k}</dt>
                              <dd className="mt-0.5 break-all text-amber-200">{v}</dd>
                            </div>
                          )
                        )}
                      </dl>
                    </div>
                  </div>
                )}

                {activeItem.artifactType === 'charter-record' && (
                  <div className="rounded-xl border border-slate-700 bg-[#0b0f17] p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 font-mono-tech text-xs">
                      <span className="text-emerald-400">
                        NOTARIZED COLD-VAULT CORPORATE CHARTER
                      </span>
                      <span className="text-slate-400">
                        DOC #{activeItem.artifactData.documentNumber}
                      </span>
                    </div>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2 font-mono-tech text-xs">
                      <div>
                        <span className="text-slate-500">LEGAL ENTITY NAME</span>
                        <p className="mt-1 text-sm font-semibold text-white">
                          {activeItem.artifactData.legalEntityName}
                        </p>
                      </div>
                      <div>
                        <span className="text-slate-500">REGISTRATION ID</span>
                        <p className="mt-1 text-sm font-semibold text-emerald-300">
                          {activeItem.artifactData.registrationId}
                        </p>
                      </div>
                      <div>
                        <span className="text-slate-500">FOUNDED YEAR</span>
                        <p className="mt-1 text-sm font-semibold text-white">
                          {activeItem.artifactData.foundedYear}
                        </p>
                      </div>
                      <div>
                        <span className="text-slate-500">HEADQUARTERS</span>
                        <p className="mt-1 text-sm text-slate-200">
                          {activeItem.artifactData.headquarters}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 border-t border-slate-800 pt-4 text-xs text-slate-300">
                      <span className="font-mono-tech text-[10px] text-slate-500">
                        OFFICIAL MANDATE
                      </span>
                      <p className="mt-1">{activeItem.artifactData.mandate}</p>
                      <p className="mt-3 font-mono-tech text-[10px] text-slate-500">
                        NOTARY SHA-128 HASH: {activeItem.artifactData.notaryHash}
                      </p>
                    </div>
                  </div>
                )}

                {activeItem.artifactType === 'iam-audit' && (
                  <div className="space-y-4">
                    <p className="text-xs text-slate-300">
                      {activeItem.artifactData.auditNote}
                    </p>
                    <div className="overflow-x-auto rounded-xl border border-slate-800">
                      <table className="w-full text-left font-mono-tech text-xs">
                        <thead className="bg-slate-900/90 text-[10px] uppercase text-slate-400">
                          <tr>
                            <th className="px-4 py-3">Badge</th>
                            <th className="px-4 py-3">Name</th>
                            <th className="px-4 py-3">Role</th>
                            <th className="px-4 py-3">Issued Date</th>
                            <th className="px-4 py-3">Assigned Node</th>
                            <th className="px-4 py-3">Sync Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/80 bg-black/50">
                          {activeItem.artifactData.directoryExtract.map((row) => (
                            <tr key={row.badge} className="hover:bg-slate-900/40">
                              <td className="px-4 py-3 text-slate-300">{row.badge}</td>
                              <td className="px-4 py-3 font-semibold text-white">
                                {row.name}
                              </td>
                              <td className="px-4 py-3 text-slate-400">{row.role}</td>
                              <td className="px-4 py-3 text-slate-200">{row.issued}</td>
                              <td className="px-4 py-3 text-slate-300">{row.node}</td>
                              <td className="px-4 py-3">
                                <span
                                  className={`rounded px-2 py-0.5 text-[10px] ${
                                    row.status === 'VERIFIED'
                                      ? 'bg-emerald-950/60 text-emerald-400'
                                      : 'bg-amber-950/70 text-amber-300'
                                  }`}
                                >
                                  {row.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {activeItem.artifactType === 'system-log' && (
                  <div className="rounded-xl border border-red-900/50 bg-[#050608] p-5 font-mono-tech text-xs">
                    <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-2 text-red-400">
                      <span>{activeItem.artifactData.systemHeader}</span>
                      <span>READ-ONLY DUMP</span>
                    </div>
                    <div className="space-y-2.5">
                      {activeItem.artifactData.entries.map((entry) => (
                        <div
                          key={entry.time}
                          className="flex flex-col gap-1 rounded border border-slate-900 bg-slate-950/80 px-3 py-2 sm:flex-row sm:items-center sm:gap-4"
                        >
                          <span className="shrink-0 text-slate-500">{entry.time}</span>
                          <span
                            className={`w-20 shrink-0 font-bold ${
                              entry.level === 'CRITICAL' || entry.level === 'ALERT'
                                ? 'text-red-400'
                                : entry.level === 'WARN'
                                ? 'text-amber-400'
                                : 'text-emerald-400'
                            }`}
                          >
                            [{entry.level}]
                          </span>
                          <span className="text-slate-200">{entry.msg}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeItem.artifactType === 'outbound-trace' && (
                  <div className="rounded-xl border border-slate-700 bg-black/60 p-5 font-mono-tech text-xs space-y-3">
                    <div className="flex items-center gap-2 text-slate-300">
                      <FileCode2 className="h-4 w-4 text-amber-400" />
                      <span>INTERCEPTED DOCUMENT LINK TELEMETRY</span>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded border border-slate-800 bg-slate-950 p-3">
                        <span className="text-[10px] text-slate-500">VISIBLE UI LABEL</span>
                        <p className="mt-1 text-slate-200">
                          {activeItem.artifactData.labeledButtonText}
                        </p>
                      </div>
                      <div className="rounded border border-slate-800 bg-slate-950 p-3">
                        <span className="text-[10px] text-slate-500">EXPECTED INTERNAL ORIGIN</span>
                        <p className="mt-1 break-all text-emerald-300">
                          {activeItem.artifactData.expectedOrigin}
                        </p>
                      </div>
                    </div>
                    <div className="rounded border border-red-900/40 bg-red-950/20 p-3">
                      <span className="text-[10px] text-red-400">
                        CAPTURED OUTBOUND DESTINATION
                      </span>
                      <p className="mt-1 break-all text-sm text-white">
                        {activeItem.artifactData.actualRequestTarget}
                      </p>
                      <p className="mt-2 text-slate-400">
                        Protocol: {activeItem.artifactData.protocol} · Returned:{' '}
                        {activeItem.artifactData.contentTypeReturned}
                      </p>
                    </div>
                  </div>
                )}

                {activeItem.artifactType === 'cert-dump' && (
                  <div className="space-y-4 font-mono-tech text-xs">
                    <div className="rounded-lg border border-emerald-700/40 bg-emerald-950/20 p-4">
                      <span className="text-[10px] text-emerald-400">
                        PUBLIC TRUST SEAL DISPLAYED ON PORTAL
                      </span>
                      <p className="mt-1 text-sm font-semibold text-white">
                        {activeItem.artifactData.displayedSealText}
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-700 bg-black/70 p-4">
                      <div className="mb-3 flex items-center gap-2 text-slate-300">
                        <Lock className="h-4 w-4 text-red-400" />
                        <span>PARSED X.509 CERTIFICATE PAYLOAD</span>
                      </div>
                      <dl className="grid gap-3 sm:grid-cols-2">
                        {Object.entries(activeItem.artifactData.parsedCertificate).map(
                          ([k, v]) => (
                            <div
                              key={k}
                              className="rounded border border-slate-800 bg-slate-950 p-2.5"
                            >
                              <dt className="text-[10px] uppercase text-slate-500">{k}</dt>
                              <dd className="mt-1 text-slate-200">{v}</dd>
                            </div>
                          )
                        )}
                      </dl>
                    </div>
                  </div>
                )}

                {activeItem.artifactType === 'forensic-image' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-black/60 p-3 font-mono-tech text-xs">
                      <div>
                        <span className="text-slate-500">FILED CLAIM: </span>
                        <span className="text-white">
                          {activeItem.artifactData.filedTimestamp} ·{' '}
                          {activeItem.artifactData.filedLocation}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setZoomed((z) => !z);
                          }}
                          className="inline-flex items-center gap-1.5 rounded border border-slate-700 bg-slate-900 px-3 py-1.5 text-slate-200 hover:border-cyan-500 cursor-pointer"
                        >
                          {zoomed ? (
                            <>
                              <ZoomOut className="h-3.5 w-3.5" />
                              <span>RESET ZOOM</span>
                            </>
                          ) : (
                            <>
                              <ZoomIn className="h-3.5 w-3.5" />
                              <span>MAGNIFY CLOCK / ATRIUM</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setShowExif((s) => !s);
                          }}
                          className="inline-flex items-center gap-1.5 rounded border border-slate-700 bg-slate-900 px-3 py-1.5 text-slate-200 hover:border-amber-500 cursor-pointer"
                        >
                          <AlertCircle className="h-3.5 w-3.5 text-amber-400" />
                          <span>{showExif ? 'HIDE EXIF DATA' : 'INSPECT EXIF METADATA'}</span>
                        </button>
                      </div>
                    </div>

                    <div className="relative overflow-hidden rounded-xl border border-slate-700 bg-black">
                      <img
                        src={activeItem.artifactData.imageUrl}
                        alt={activeItem.artifactData.filedCaption}
                        className={`w-full transition-transform duration-500 ${
                          zoomed
                            ? 'scale-[1.85] origin-[64%_28%]'
                            : 'scale-100'
                        }`}
                      />
                      <div className="border-t border-slate-800 bg-black/85 px-4 py-2.5 font-mono-tech text-xs text-slate-300">
                        MEMO: "{activeItem.artifactData.memoExcerpt}"
                      </div>
                    </div>

                    {showExif && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-xl border border-amber-700/50 bg-black/75 p-4 font-mono-tech text-xs"
                      >
                        <p className="mb-2 text-amber-400">EMBEDDED FILE EXIF HEADERS</p>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {Object.entries(activeItem.artifactData.exifMetadata).map(
                            ([k, v]) => (
                              <div key={k} className="rounded border border-slate-800 bg-slate-950 p-2">
                                <span className="block text-[10px] uppercase text-slate-500">
                                  {k}
                                </span>
                                <span className="text-slate-100">{v}</span>
                              </div>
                            )
                          )}
                        </div>
                      </motion.div>
                    )}
                  </div>
                )}
              </div>

              {/* Modal Footer Action */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedId(null);
                  }}
                  className="rounded-md border border-slate-700 bg-slate-900 px-3.5 py-2 font-mono-tech text-xs text-slate-300 hover:border-slate-500 hover:text-white cursor-pointer"
                >
                  ← Back to Evidence Room
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    const id = activeItem.id;
                    setSelectedId(null);
                    onOpenReportFor(id);
                  }}
                  className="inline-flex items-center gap-2 rounded-md border border-emerald-600/60 bg-emerald-950/50 px-4 py-2 font-mono-tech text-xs font-semibold tracking-wider text-emerald-200 transition hover:bg-emerald-900/60 cursor-pointer"
                >
                  <FileText className="h-4 w-4" />
                  <span>Log Finding for {activeItem.code}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
