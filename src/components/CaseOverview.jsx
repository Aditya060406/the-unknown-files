import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { CASE_META, EVIDENCE_ITEMS } from '../data/caseData';
import { soundEngine } from '../utils/soundEngine';
import EvidenceRegister from './EvidenceRegister';
import ProgressionPanel from './ProgressionPanel';
import { DEFAULT_PROGRESSION } from '../data/achievements';

export default function CaseOverview({
  onNavigate,
  inspectedIds,
  findings,
  submittedFinal,
  progression = DEFAULT_PROGRESSION,
}) {
  const go = (tab, id) => {
    soundEngine.playClick();
    onNavigate(tab, id);
  };

  const facts = [
    ['Case number', CASE_META.caseId],
    ['Access', CASE_META.classification],
    ['Organization', CASE_META.subjectOrganization],
    ['Archive recovered', CASE_META.recoveredDate],
    ['Round', CASE_META.roundLabel],
    ['Items examined', `${inspectedIds.length} of ${EVIDENCE_ITEMS.length}`],
    ['Mysteries chosen', `${Math.min(3, Object.keys(findings).length)} of 3 (any 3 of 7)`],
    ['Badges achieved', `${progression.completedCount} of 3 badges`],
    ['Investigator rank', `Level ${progression.level} · ${progression.rank}`],
    ['Experience', `${progression.xp} / ${progression.maxXp} XP`],
    ['Final report', submittedFinal ? 'Sent' : 'Not sent'],
  ];

  return (
    <div className="space-y-6">
      <div className="page-head">
        <div>
          <span className="chip chip-red">Restricted access: {CASE_META.caseId}</span>
          <span className="chip">Sovereign influence found</span>
          <h2>{CASE_META.title}</h2>
          <p>{CASE_META.tagline}</p>
        </div>
        <button type="button" onClick={() => go('evidence')} className="btn btn-primary">
          <span>Examine the evidence</span>
          <ArrowRight />
        </button>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-5">
        <section className="panel lg:col-span-3">
          <h3 className="panel-head">Case brief</h3>
          <div className="space-y-4 p-4 text-sm leading-relaxed text-ink-2">
            <p className="max-w-prose">{CASE_META.briefing}</p>
            <ol className="max-w-prose list-decimal space-y-2 pl-5">
              {CASE_META.objectives.map((obj) => (
                <li key={obj}>{obj}</li>
              ))}
            </ol>
          </div>
          <img
            src="/assets/abandoned-intel-facility.jpg"
            alt="Dark server room at the recovery site"
            className="h-48 w-full border-t border-line object-cover"
          />
        </section>

        <section className="panel lg:col-span-2">
          <h3 className="panel-head">Case record</h3>
          <dl className="fields">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <ProgressionPanel
        progression={progression}
        onInspectItem={() => go('evidence')}
      />

      <EvidenceRegister
        inspectedIds={inspectedIds}
        findings={findings}
        onOpen={(id) => go('evidence', id)}
      />
    </div>
  );
}
