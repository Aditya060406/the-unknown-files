import { useState } from 'react';
import { SUSPECT_PROFILES } from '../data/caseData';
import { soundEngine } from '../utils/soundEngine';

export default function SuspectProfiles({ isMobile = false }) {
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(SUSPECT_PROFILES[0].id);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);

  const filtered = SUSPECT_PROFILES.filter((p) =>
    `${p.name} ${p.title} ${p.badgeId} ${p.assignedNode}`
      .toLowerCase()
      .includes(query.toLowerCase())
  );

  const active =
    SUSPECT_PROFILES.find((p) => p.id === selectedId) || filtered[0] || SUSPECT_PROFILES[0];

  const rows = [
    ['Badge', active.badgeId],
    ['Badge issue date', active.issuedDate],
    ['Time at Helios-Vanguard', active.tenure],
    ['Education', active.education],
    ['Assigned node', active.assignedNode],
    ['Clearance', active.clearance],
    ['Profile', active.bio],
    ['Recent activity', active.recentActivity],
  ];

  return (
    <div className="space-y-6">
      <div className="page-head">
        <div>
          <h2>Personnel</h2>
          <p>Compare these staff records with the other sources.</p>
        </div>
        <div className="w-full sm:w-72">
          <label htmlFor="person-filter" className="field-label">
            Search by name, badge or node
          </label>
          <input
            id="person-filter"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="input"
          />
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className={`panel overflow-hidden lg:col-span-5 ${isMobile && mobileDetailOpen ? 'hidden' : ''}`}>
          {filtered.map((person) => (
            <button
              key={person.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSelectedId(person.id);
                if (isMobile) setMobileDetailOpen(true);
              }}
              aria-current={active.id === person.id ? 'true' : undefined}
              className="block w-full border-b border-line px-4 py-3 text-left last:border-b-0 hover:bg-sunken aria-[current]:bg-selected cursor-pointer"
            >
              <span className="block text-sm font-semibold">{person.name}</span>
              <span className="block text-[13px] text-ink-2">{person.title}</span>
              <span className="mt-1 block font-mono text-xs text-ink-3">
                {person.badgeId} · {person.assignedNode}
              </span>
            </button>
          ))}
          {filtered.length === 0 && (
            <p className="p-4 text-sm text-ink-3">No record matches "{query}". Change the search text.</p>
          )}
        </div>

        <section
          className={`panel overflow-hidden lg:col-span-7 ${isMobile && !mobileDetailOpen ? 'hidden' : ''}`}
        >
          {isMobile && mobileDetailOpen && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setMobileDetailOpen(false);
              }}
              className="btn m-3"
            >
              Return to the list
            </button>
          )}
          <h3 className="panel-head">
            <span>{active.name}</span>
            <span className="text-[13px] font-normal text-ink-3">{active.title}</span>
          </h3>
          <dl className="fields">
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
