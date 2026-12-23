import type { Subscription } from '../types'
import { monthlyByCategory } from '../lib/calc'
import { formatWon } from '../lib/format'

/** 막대·점 색: 글자색(ink)의 농도만 바꿔 라이트·다크 모두에서 무채색으로 보이게 한다 */
const SHADES = [1, 0.72, 0.52, 0.36, 0.24, 0.15]
const MAX_ROWS = 6

/** 카테고리별 월 지출 (구독중만). 상위 5개 + 나머지는 '그 밖' 한 줄로 묶는다 */
export default function CategoryBreakdown({ subscriptions }: { subscriptions: Subscription[] }) {
  const all = monthlyByCategory(subscriptions)
  if (all.length === 0) return null

  const rows =
    all.length > MAX_ROWS
      ? [
          ...all.slice(0, MAX_ROWS - 1),
          all.slice(MAX_ROWS - 1).reduce(
            (acc, c) => ({ category: `그 밖 ${all.length - MAX_ROWS + 1}개`, monthly: acc.monthly + c.monthly, count: acc.count + c.count }),
            { category: '', monthly: 0, count: 0 },
          ),
        ]
      : all
  const total = rows.reduce((sum, r) => sum + r.monthly, 0)
  const pct = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0)

  return (
    <section className="panel overflow-hidden" aria-label="카테고리별 지출">
      <header className="flex h-12 items-center gap-2 px-5">
        <h2 className="text-sm font-semibold">카테고리별 지출</h2>
        <span className="count">{all.length}</span>
        <span className="ml-auto text-xs text-ink-2">
          월 <b className="num font-medium text-ink">{formatWon(total)}</b> · 연 <b className="num font-medium text-ink">{formatWon(total * 12)}</b>
        </span>
      </header>

      <div className="px-5 pb-4">
        <div
          className="flex h-2 w-full overflow-hidden rounded-full bg-sunken"
          role="img"
          aria-label={rows.map((r) => `${r.category} ${pct(r.monthly)}%`).join(', ')}
        >
          {rows.map((r, i) => (
            <span
              key={r.category}
              className="h-full first:rounded-l-full last:rounded-r-full"
              style={{
                width: `${(r.monthly / total) * 100}%`,
                background: 'var(--ink)',
                opacity: SHADES[i] ?? SHADES[SHADES.length - 1],
                marginRight: i < rows.length - 1 ? 2 : 0,
              }}
            />
          ))}
        </div>

        <ul className="mt-3 divide-y divide-line">
          {rows.map((r, i) => (
            <li key={r.category} className="flex items-center gap-3 py-2 text-sm">
              <span
                aria-hidden
                className="size-2 shrink-0 rounded-full"
                style={{ background: 'var(--ink)', opacity: SHADES[i] ?? SHADES[SHADES.length - 1] }}
              />
              <span className="min-w-0 flex-1 truncate">{r.category}</span>
              <span className="text-xs text-ink-3 num">{r.count}개</span>
              <span className="w-10 text-right text-xs text-ink-2 num">{pct(r.monthly)}%</span>
              <span className="w-24 text-right font-medium num">{formatWon(r.monthly)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-ink-3">구독중인 서비스의 월 환산 실부담액 기준이에요. 카테고리는 구독 수정 화면에서 바꿀 수 있어요.</p>
      </div>
    </section>
  )
}
