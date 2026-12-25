'use client'

import { useSyncExternalStore } from 'react'

import { MOTION_STORAGE_KEY, REDUCE_MOTION_CLASS } from './motion-boot'

/**
 * Preferência "Remover animações" (menu do perfil). Fica no localStorage e vira
 * a classe `reduce-motion` no <html>; o CSS global zera transições e animações
 * com essa classe, e as animações em JS consultam `isMotionReduced()`.
 */
const CHANGE_EVENT = 'deck:motion-change'

/** Animações desligadas pelo usuário no site. */
export function isMotionDisabledByUser() {
  if (typeof document === 'undefined') {
    return false
  }
  return document.documentElement.classList.contains(REDUCE_MOTION_CLASS)
}

/** Desligadas no site ou no sistema operacional. */
export function isMotionReduced() {
  if (typeof window === 'undefined') {
    return false
  }
  return (
    isMotionDisabledByUser() ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export function setMotionDisabled(disabled: boolean) {
  document.documentElement.classList.toggle(REDUCE_MOTION_CLASS, disabled)
  try {
    if (disabled) {
      localStorage.setItem(MOTION_STORAGE_KEY, '1')
    } else {
      localStorage.removeItem(MOTION_STORAGE_KEY)
    }
  } catch {
    // localStorage indisponível (modo privado etc.): vale só nesta aba.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

export function onMotionChange(listener: () => void) {
  window.addEventListener(CHANGE_EVENT, listener)
  return () => window.removeEventListener(CHANGE_EVENT, listener)
}

/** Estado reativo da preferência do site, para o item do menu. */
export function useMotionDisabled() {
  return useSyncExternalStore(
    onMotionChange,
    isMotionDisabledByUser,
    () => false,
  )
}
