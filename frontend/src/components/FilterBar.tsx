import {
  CATEGORY_OPTIONS, PERIOD_OPTIONS, defaultFilters, isDirty,
  type SiteFilters,
} from '../filterConfig';
import type { SiteCategory } from '../types';

interface Props {
  filters: SiteFilters;
  onChange: (f: SiteFilters) => void;
  count: number;
}

export default function FilterBar({ filters, onChange, count }: Props) {
  const toggleCategory = (c: SiteCategory) =>
    onChange({
      ...filters,
      categories: filters.categories.includes(c)
        ? filters.categories.filter(x => x !== c)
        : [...filters.categories, c],
    });

  return (
    <div className="absolute left-3 top-3 z-10 flex max-h-[calc(100vh-1.5rem)] w-80 flex-col gap-3 overflow-y-auto rounded-lg bg-white/95 p-3 shadow-lg">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">Filtriraj kulturnu baštinu</h1>
        {isDirty(filters) && (
          <button className="text-xs text-blue-600 hover:underline"
                  onClick={() => onChange(defaultFilters)}>
            Resetuj
          </button>
        )}
      </div>

      <input
        value={filters.q}
        onChange={e => onChange({ ...filters, q: e.target.value })}
        placeholder="Pretraži lokalitete…"
        className="rounded border border-slate-300 px-2 py-1.5 text-sm"
      />

      <Section title="Vrsta lokaliteta">
        {CATEGORY_OPTIONS.map(o => (
          <label key={o.value} className="flex cursor-pointer items-center gap-2 py-0.5 text-sm">
            <input type="checkbox"
                   checked={filters.categories.includes(o.value)}
                   onChange={() => toggleCategory(o.value)} />
            {o.label}
          </label>
        ))}
      </Section>

      <Section title="Historijski period">
        {PERIOD_OPTIONS.map(o => (
          <label key={o.label} className="flex cursor-pointer items-center gap-2 py-0.5 text-sm">
            <input type="radio" name="period"
                   checked={filters.period === o.value}
                   onChange={() => onChange({ ...filters, period: o.value })} />
            {o.label}
          </label>
        ))}
      </Section>

      <Section title="Dodatne karakteristike">
        <label className="flex cursor-pointer items-center gap-2 py-0.5 text-sm">
          <input type="checkbox" checked={filters.nationalMonumentsOnly}
                 onChange={e => onChange({ ...filters, nationalMonumentsOnly: e.target.checked })} />
          Nacionalni spomenici BiH
        </label>
        <label className="flex cursor-pointer items-center gap-2 py-0.5 text-sm">
          <input type="checkbox" checked={filters.with3dModelOnly}
                 onChange={e => onChange({ ...filters, with3dModelOnly: e.target.checked })} />
          Samo lokaliteti s 3D modelom
        </label>
      </Section>

      <p className="border-t pt-2 text-xs text-slate-500">Prikazano lokaliteta: {count}</p>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
        {title}
      </legend>
      {children}
    </fieldset>
  );
}