import { EVIDENCE_ITEMS } from '../data/caseData';

export default function EvidenceRegister({ inspectedIds, findings, onOpen }) {
  return (
    <section className="panel overflow-hidden">
      <h3 className="panel-head">
        <span>Evidence register</span>
        <span className="text-[13px] font-normal text-ink-3">{EVIDENCE_ITEMS.length} items</span>
      </h3>
      <div className="overflow-x-auto">
        <table className="tbl register">
          <thead>
            <tr>
              <th>Tag</th>
              <th>Item</th>
              <th className="hidden lg:table-cell">Source</th>
              <th className="hidden xl:table-cell">Record time</th>
              <th>State</th>
            </tr>
          </thead>
          <tbody>
            {EVIDENCE_ITEMS.map((item) => {
              const state = findings[item.id]
                ? ['state state-done', 'Reported']
                : inspectedIds.includes(item.id)
                ? ['state state-open', 'Examined']
                : ['state', 'Not examined'];
              return (
                <tr key={item.id} onClick={() => onOpen(item.id)} className="cursor-pointer">
                  <td className="w-px">
                    <span className="etag">{item.code}</span>
                  </td>
                  <td>
                    <div className="flex items-center gap-4">
                      <img
                        src={item.previewImage}
                        alt=""
                        className="hidden h-14 w-24 shrink-0 rounded object-cover sm:block"
                      />
                      <div className="row-body">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpen(item.id);
                          }}
                          className="text-left text-base font-medium underline-offset-4 hover:underline cursor-pointer"
                        >
                          {item.title}
                        </button>
                        <p className="text-sm text-ink-3">{item.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="hidden font-mono text-[13px] text-ink-2 lg:table-cell">{item.sourceNode}</td>
                  <td className="hidden font-mono text-[13px] text-ink-2 xl:table-cell">{item.timestamp}</td>
                  <td>
                    <span className={state[0]}>{state[1]}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
