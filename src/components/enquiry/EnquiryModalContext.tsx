import { useSyncExternalStore, type ReactNode } from 'react'
import { EnquiryModal, type EnquiryPreset } from '@/components/enquiry/EnquiryModal'

type EnquiryModalContextValue = {
  openEnquiry: (preset: EnquiryPreset) => void
  closeEnquiry: () => void
}

type EnquiryModalState = {
  open: boolean
  preset: EnquiryPreset | null
  sessionKey: number
  returnFocus: HTMLElement | null
}

type EnquiryModalStore = {
  state: EnquiryModalState
  listeners: Set<() => void>
}

const initialState: EnquiryModalState = {
  open: false,
  preset: null,
  sessionKey: 0,
  returnFocus: null,
}

const globalStore = globalThis as typeof globalThis & {
  __levronEnquiryModalStore?: EnquiryModalStore
}

function getStore(): EnquiryModalStore {
  if (!globalStore.__levronEnquiryModalStore) {
    globalStore.__levronEnquiryModalStore = {
      state: initialState,
      listeners: new Set(),
    }
  }
  return globalStore.__levronEnquiryModalStore
}

function emit() {
  getStore().listeners.forEach((listener) => listener())
}

function openEnquiry(nextPreset: EnquiryPreset) {
  const store = getStore()
  store.state = {
    open: true,
    preset: nextPreset,
    sessionKey: store.state.sessionKey + 1,
    returnFocus: document.activeElement instanceof HTMLElement ? document.activeElement : null,
  }
  emit()
}

function closeEnquiry() {
  const store = getStore()
  store.state = { ...store.state, open: false }
  emit()
}

function subscribe(listener: () => void) {
  const { listeners } = getStore()
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot() {
  return getStore().state
}

const enquiryActions: EnquiryModalContextValue = { openEnquiry, closeEnquiry }

export function EnquiryModalProvider({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <EnquiryModalHost />
    </>
  )
}

function EnquiryModalHost() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)

  return (
    <EnquiryModal
      open={snapshot.open}
      preset={snapshot.preset}
      sessionKey={snapshot.sessionKey}
      returnFocus={snapshot.returnFocus}
      onClose={closeEnquiry}
    />
  )
}

export function useEnquiryModal(): EnquiryModalContextValue {
  return enquiryActions
}
