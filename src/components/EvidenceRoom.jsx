import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, FileSearch, ZoomIn, ZoomOut, X } from 'lucide-react';
import { EVIDENCE_ITEMS } from '../data/caseData';
import { soundEngine } from '../utils/soundEngine';
import EvidenceRegister from './EvidenceRegister';

// Readable names for record keys. The values stay exactly as recorded.
const KEY_LABELS = {
  from: 'From', subject: 'Subject', verifiedGateway: 'Verified gateway', dnsRegistry: 'DNS record',
  sourceBanner: 'Link source', resolvedHref: 'Link target', httpReferrer: 'HTTP referrer',
  tlsSniHost: 'TLS server name', whoisCreated: 'Domain created',
  commonName: 'Common name', subjectAltNames: 'Alternative names', issuer: 'Issuer',
  signatureAlgorithm: 'Signature algorithm', validFrom: 'Valid from', validTo: 'Valid to', trustStatus: 'Trust status',
  cameraModel: 'Camera', captureTimestamp: 'Capture time', gpsFacilityTag: 'Location tag',
  exposureMode: 'Exposure', sha256: 'SHA-256',
};

function Fields({ title, rows, mono = true }) {
  return (
    <div className="panel overflow-hidden">
      <h4 className="panel-head">{title}</h4>
      <dl className="fields">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{KEY_LABELS[k] || k}</dt>
            <dd className={mono ? 'font-mono !text-[13px]' : ''}>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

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

  const d = activeItem?.artifactData;
  const close = () => {
    soundEngine.playClick();
    setSelectedId(null);
  };

  return (
    <div className="space-y-6">
      <div className="page-head">
        <div>
          <h2>Evidence Room</h2>
          <p>Select an item to open its record.</p>
        </div>
        <p>
          Examined: {inspectedIds.length} of {EVIDENCE_ITEMS.length}
        </p>
      </div>

      <EvidenceRegister inspectedIds={inspectedIds} findings={findings} onOpen={openEvidence} />

      <AnimatePresence>
        {activeItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="scrim"
            onClick={() => setSelectedId(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`${activeItem.code} record`}
              onClick={(e) => e.stopPropagation()}
              className="dialog max-w-4xl"
            >
              <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-line bg-sheet px-4 py-3 sm:px-6">
                <div>
                  <p className="flex flex-wrap items-center gap-2 text-[13px] text-ink-3">
                    <span className="etag">{activeItem.code}</span>
                    {activeItem.category}
                  </p>
                  <h3 className="mt-1 text-xl font-semibold">{activeItem.title}</h3>
                </div>
                <button type="button" onClick={close} aria-label="Close the record" className="btn">
                  <X />
                </button>
              </div>

              <div className="space-y-4 p-4 sm:p-6">
                <p className="font-mono text-xs text-ink-3">
                  {activeItem.sourceNode} · {activeItem.timestamp}
                </p>
                <div className="note flex items-start gap-3">
                  <FileSearch className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} />
                  <p>{activeItem.inspectionHint}</p>
                </div>

                {activeItem.artifactType === 'network-capture' && (
                  <div className="space-y-4">
                    <Fields title="Internal memo header" rows={Object.entries(d.officialMemoHeader)} />
                    <Fields title="Captured archive link" rows={Object.entries(d.capturedRedirectPacket)} />
                  </div>
                )}

                {activeItem.artifactType === 'charter-record' && (
                  <Fields
                    title="Corporate charter from offline storage"
                    mono={false}
                    rows={[
                      ['Document number', d.documentNumber],
                      ['Legal name', d.legalEntityName],
                      ['Registration ID', d.registrationId],
                      ['Year founded', d.foundedYear],
                      ['Headquarters', d.headquarters],
                      ['Purpose', d.mandate],
                      ['Notary hash', d.notaryHash],
                    ]}
                  />
                )}

                {activeItem.artifactType === 'iam-audit' && (
                  <div className="space-y-3">
                    <p className="text-sm text-ink-2">{d.auditNote}</p>
                    <div className="panel overflow-x-auto">
                      <table className="tbl">
                        <thead>
                          <tr>
                            <th>Badge</th>
                            <th>Name</th>
                            <th>Role</th>
                            <th>Issue date</th>
                            <th>Assigned node</th>
                            <th>Sync status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {d.directoryExtract.map((row) => (
                            <tr key={row.badge}>
                              <td className="font-mono text-xs">{row.badge}</td>
                              <td className="font-medium">{row.name}</td>
                              <td className="text-ink-2">{row.role}</td>
                              <td className="font-mono text-xs">{row.issued}</td>
                              <td className="font-mono text-xs">{row.node}</td>
                              <td className="font-mono text-xs">{row.status}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {activeItem.artifactType === 'system-log' && (
                  <div className="panel overflow-hidden">
                    <h4 className="panel-head font-mono !text-xs">{d.systemHeader}</h4>
                    <div className="overflow-x-auto">
                      <table className="tbl font-mono !text-xs">
                        <thead>
                          <tr>
                            <th>Time</th>
                            <th>Level</th>
                            <th>Message</th>
                          </tr>
                        </thead>
                        <tbody>
                          {d.entries.map((entry) => (
                            <tr key={entry.time}>
                              <td className="whitespace-nowrap">{entry.time}</td>
                              <td className="font-semibold">{entry.level}</td>
                              <td>{entry.msg}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {activeItem.artifactType === 'outbound-trace' && (
                  <Fields
                    title="Captured download link"
                    rows={[
                      ['Button text', d.labeledButtonText],
                      ['Expected address', d.expectedOrigin],
                      ['Actual address', d.actualRequestTarget],
                      ['Protocol', d.protocol],
                      ['Content returned', d.contentTypeReturned],
                      ['Note', d.notes],
                    ]}
                  />
                )}

                {activeItem.artifactType === 'cert-dump' && (
                  <div className="space-y-4">
                    <Fields title="Security seal shown on the portal" rows={[['Seal text', d.displayedSealText]]} />
                    <Fields title="X.509 certificate fields" rows={Object.entries(d.parsedCertificate)} />
                  </div>
                )}

                {activeItem.artifactType === 'forensic-image' && (
                  <div className="space-y-4">
                    <Fields
                      title="Filed claim"
                      mono={false}
                      rows={[
                        ['Time', d.filedTimestamp],
                        ['Location', d.filedLocation],
                        ['Memo', d.memoExcerpt],
                      ]}
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setZoomed((z) => !z);
                        }}
                        className="btn"
                      >
                        {zoomed ? <ZoomOut /> : <ZoomIn />}
                        <span>{zoomed ? 'Show the full photo' : 'Enlarge the wall clock'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setShowExif((v) => !v);
                        }}
                        className="btn"
                      >
                        <span>{showExif ? 'Hide file data (EXIF)' : 'Show file data (EXIF)'}</span>
                      </button>
                    </div>
                    <div className="overflow-hidden rounded border border-line bg-sunken">
                      <img
                        src={d.imageUrl}
                        alt={d.filedCaption}
                        className={`w-full transition-transform duration-300 ${
                          zoomed ? 'scale-[1.85] origin-[64%_28%]' : 'scale-100'
                        }`}
                      />
                    </div>
                    {showExif && <Fields title="File data (EXIF)" rows={Object.entries(d.exifMetadata)} />}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 sm:px-6">
                <button type="button" onClick={close} className="btn">
                  Return to the Evidence Room
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    const id = activeItem.id;
                    setSelectedId(null);
                    onOpenReportFor(id);
                  }}
                  className="btn btn-primary"
                >
                  <span>Record a finding for {activeItem.code}</span>
                  <ArrowRight />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
