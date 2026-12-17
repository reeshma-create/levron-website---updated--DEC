/**
 * Main marketing nav. Platform is a menu of existing sections.
 * It does not add pages; each leaf is an anchor already on the page.
 */
export type NavChild = {
  id: string
  label: string
}

export type NavGroup = {
  label: string
  children: readonly NavChild[]
}

export type NavMenuEntry = NavChild | NavGroup

export type NavItem = {
  id: string
  label: string
  menu?: readonly NavMenuEntry[]
}

export function isNavGroup(entry: NavMenuEntry): entry is NavGroup {
  return 'children' in entry
}

export const nav: readonly NavItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'levron-products', label: 'Products' },
  {
    id: 'platform',
    label: 'Platform',
    menu: [
      {
        label: 'Investment Markets',
        children: [
          { id: 'uae-advantage', label: 'UAE Advantage' },
          { id: 'why-india', label: 'Local & International Markets' },
        ],
      },
      { id: 'why-real-estate', label: 'Why Real Estate' },
      { id: 'why-levron', label: 'Why LEVRON' },
      { id: 'platform', label: 'Capabilities' },
    ],
  },
  { id: 'leadership', label: 'Leadership' },
  { id: 'contact', label: 'Contact Us' },
] as const

function menuIds(item: NavItem): string[] {
  if (!item.menu) return [item.id]
  const ids = [item.id]
  for (const entry of item.menu) {
    if (isNavGroup(entry)) {
      for (const child of entry.children) {
        if (!ids.includes(child.id)) ids.push(child.id)
      }
    } else if (!ids.includes(entry.id)) {
      ids.push(entry.id)
    }
  }
  return ids
}

/** Section ids observed for scroll-spy, including Platform menu targets. */
export function navSpyIds(): string[] {
  const ids: string[] = []
  for (const item of nav) {
    for (const id of menuIds(item)) {
      if (!ids.includes(id)) ids.push(id)
    }
  }
  return ids
}

export function navHighlightId(sectionId: string): string {
  for (const item of nav) {
    if (menuIds(item).includes(sectionId)) return item.id
  }
  return sectionId
}
