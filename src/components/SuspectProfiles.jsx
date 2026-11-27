import { useState } from 'react';
import { motion } from 'framer-motion';
import { BadgeCheck, Calendar, Cpu, GraduationCap, Search, Shield, UserCheck } from 'lucide-react';
import { SUSPECT_PROFILES } from '../data/caseData';
import { soundEngine } from '../utils/soundEngine';
import { SuspectHoloPortrait } from './ForensicVisuals';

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

  return (
    <div className="space-y-6">
      {/* Header + Search */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <p className="font-mono-tech text-xs uppercase tracking-wider text-slate-400">
            Staff Directory &amp; Clearance Logs · Cross-reference with E-03
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-slate-100 sm:text-3xl">
            Personnel Roster
          </h2>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter name, badge, or node..."
            className="w-full rounded-lg border border-slate-800 bg-black/70 py-2 pr-3 pl-9 font-mono-tech text-xs text-slate-200 placeholder:text-slate-600 focus:border-amber-500/60 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Roster List */}
        <div className={`space-y-3 lg:col-span-5 ${isMobile && mobileDetailOpen ? 'hidden' : 'block'}`}>
          {filtered.map((person) => {
            const isActive = active.id === person.id;
            return (
              <button
                key={person.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSelectedId(person.id);
                  if (isMobile) setMobileDetailOpen(true);
                }}
                className={`w-full rounded-xl border p-4 text-left transition cursor-pointer ${
                  isActive
                    ? 'border-amber-500/70 bg-amber-950/20 shadow-[0_0_24px_rgba(245,158,11,0.12)]'
                    : 'intel-panel border-slate-800 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tech text-xs font-semibold text-amber-400">
                    {person.badgeId}
                  </span>
                  <span className="font-mono-tech text-[10px] text-slate-400">
                    {person.assignedNode}
                  </span>
                </div>
                <h3 className="mt-1.5 font-display text-base font-bold text-white">
                  {person.name}
                </h3>
                <p className="text-xs text-slate-400">{person.title}</p>
              </button>
            );
          })}
          {filtered.length === 0 && (
            <div className="rounded-xl border border-slate-800 bg-black/50 p-6 text-center font-mono-tech text-xs text-slate-500">
              No personnel dossier matches "{query}".
            </div>
          )}
        </div>

        {/* Right Detailed Dossier */}
        <motion.div
          key={active.id}
          initial={{ opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          className={`intel-panel rounded-2xl p-6 lg:col-span-7 ${
            isMobile && !mobileDetailOpen ? 'hidden' : 'block'
          }`}
        >
          {isMobile && mobileDetailOpen && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setMobileDetailOpen(false);
              }}
              className="mb-4 inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono-tech text-xs text-slate-200 hover:border-slate-500 cursor-pointer"
            >
              <span>← Back to Roster</span>
            </button>
          )}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-5">
            <div className="flex items-center gap-4">
              <SuspectHoloPortrait id={active.id} name={active.name} />
              <div>
                <span className="font-mono-tech text-xs text-slate-400">
                  DOSSIER {active.id} // BADGE {active.badgeId}
                </span>
                <h3 className="mt-1 font-display text-2xl font-bold text-white">
                  {active.name}
                </h3>
                <p className="text-sm text-slate-300">{active.title}</p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded border border-slate-700 bg-black/60 px-3 py-1 font-mono-tech text-[11px] text-slate-300">
              <Shield className="h-3.5 w-3.5 text-amber-400" />
              {active.clearance}
            </span>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 font-mono-tech text-xs">
            <div className="rounded-lg border border-slate-800 bg-black/50 p-3.5">
              <div className="flex items-center gap-2 text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                <span>BADGE ISSUED DATE</span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-white">
                {active.issuedDate}
              </p>
            </div>

            <div className="rounded-lg border border-slate-800 bg-black/50 p-3.5">
              <div className="flex items-center gap-2 text-slate-500">
                <UserCheck className="h-3.5 w-3.5" />
                <span>TENURE AT HELIOS-VANGUARD</span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-white">
                {active.tenure}
              </p>
            </div>

            <div className="rounded-lg border border-slate-800 bg-black/50 p-3.5">
              <div className="flex items-center gap-2 text-slate-500">
                <GraduationCap className="h-3.5 w-3.5" />
                <span>EDUCATION CREDENTIAL</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-200">{active.education}</p>
            </div>

            <div className="rounded-lg border border-slate-800 bg-black/50 p-3.5">
              <div className="flex items-center gap-2 text-slate-500">
                <Cpu className="h-3.5 w-3.5" />
                <span>ASSIGNED TERMINAL NODE</span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-slate-200">
                {active.assignedNode}
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <div className="rounded-lg border border-slate-800 bg-black/40 p-4">
              <span className="font-mono-tech text-[10px] uppercase tracking-widest text-slate-500">
                PERSONNEL BIOGRAPHY
              </span>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                {active.bio}
              </p>
            </div>

            <div className="rounded-lg border border-slate-800 bg-black/40 p-4">
              <div className="flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-widest text-slate-500">
                <BadgeCheck className="h-3.5 w-3.5 text-emerald-400" />
                <span>RECENT ARCHIVE ACTIVITY</span>
              </div>
              <p className="mt-1.5 font-mono-tech text-xs text-slate-200">
                {active.recentActivity}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
