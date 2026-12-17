import { type ReactNode } from 'react'

type Props = {
  children: ReactNode
  className?: string
  label?: string
}

/** Native horizontal snap rail — lightweight on mobile and desktop. */
export function ExperienceRail({ children, className, label }: Props) {
  return (
    <div className={`experience-rail${className ? ` ${className}` : ''}`}>
      {label ? (
        <p className="experience-rail__hint" aria-hidden>
          {label}
        </p>
      ) : null}
      <div className="experience-rail__track" role="list">
        {children}
      </div>
    </div>
  )
}
