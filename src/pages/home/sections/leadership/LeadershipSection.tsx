import { leadership } from '@/content/leadership'
import { ChapterSeam } from '@/animations/FloatLayer'
import { WordReveal } from '@/animations/WordReveal'

/** Leadership team roster. */
export function LeadershipSection() {
  const { founder } = leadership
  const founderPerson = leadership.people.find((p) => p.featured)
  const directors = leadership.people.filter((p) => !p.featured)
  const roster = [
    {
      key: founder.name,
      anchorId: `leader-${founderPerson?.id ?? 'praneeth'}`,
      name: founder.name,
      role: founder.role,
      bio: founder.bio,
      image: founder.image,
      pending: false,
    },
    ...directors.map((p) => ({
      key: p.name,
      anchorId: `leader-${p.id}`,
      name: p.name,
      role: p.role,
      bio: p.pending ? '' : p.bio,
      image: p.image,
      pending: p.pending,
    })),
  ]

  return (
    <section id="leadership" className="bp-section bp-leaders-show cine-chapter">
      <ChapterSeam />
      <div className="bp-inner">
        <span className="bp-eyebrow anima fadeUp">{leadership.label}</span>
        <WordReveal as="h2" className="bp-h2 patch-section-title" lines={['Leadership']} mode="word" />
        <p className="cine-chapter__line anima fadeUp" data-anima-delay="2">
          {leadership.intro}
        </p>

        <div className="bp-leader-stack scroll-reveal-3d-stage" role="list" aria-label="Leadership team">
          {roster.map((person, i) => {
            const initials = person.name
              .split(' ')
              .map((w) => w[0])
              .join('')
              .slice(0, 2)
            const tone = i % 2 === 0 ? 'emerald' : 'tangerine'
            return (
              <article
                key={person.key}
                id={person.anchorId}
                className={`bp-leader-card bp-leader-card--${tone}`}
                role="listitem"
              >
                <div className="bp-leader-card__media">
                  {person.image ? (
                    <img
                      src={person.image}
                      alt={person.name}
                      width={480}
                      height={360}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <span className="bp-leader-card__mono" aria-hidden>
                      {initials}
                    </span>
                  )}
                </div>
                <div className="bp-leader-card__copy">
                  <h3>{person.name}</h3>
                  <p className="bp-leader-card__role">{person.role}</p>
                  {person.bio ? <p className="bp-leader-card__bio">{person.bio}</p> : null}
                  {person.pending && !person.bio ? (
                    <p className="bp-leader-card__pending">Profile loading</p>
                  ) : null}
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
