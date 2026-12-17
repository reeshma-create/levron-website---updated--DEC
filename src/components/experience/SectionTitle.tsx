import { assetUrl } from '@/assets'

const MARK_SRC = assetUrl('/brand/levron-mark.png')

/** Still, centred chapter title with the palm mark between two gold rules. */
export function SectionTitle({
  children,
  tone = 'light',
}: {
  children: string
  /** Background the title sits on. */
  tone?: 'light' | 'dark'
}) {
  return (
    <header className={`lv-title lv-title--${tone}`}>
      <span className="lv-title__ornament" aria-hidden>
        <img src={MARK_SRC} alt="" width={360} height={359} />
      </span>
      <h2>{children}</h2>
    </header>
  )
}
