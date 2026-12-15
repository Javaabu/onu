import { toArray } from "../../lib/utils"
import type { FormErrors } from "./form-context"

export function toDotNotation(name: string): string {
  return name.replace(/\[(\w*)\]/g, ".$1").replace(/\.$/, "")
}

/** Flattens errors to `[name, messages]` pairs, dropping empty entries. */
export function errorEntries(errors: FormErrors | null | undefined): [string, string[]][] {
  if (!errors) return []
  return Object.entries(errors)
    .map(([name, messages]) => [name, toArray(messages).filter(Boolean)] as [string, string[]])
    .filter(([, messages]) => messages.length > 0)
}

type Focusable = HTMLElement & { name?: string; disabled?: boolean }

/** Finds the control for an error key (`items.0.name`) inside `root`: by `name` (dot or bracket form), then by `id`. */
export function findField(root: ParentNode | null | undefined, name: string): HTMLElement | null {
  if (!root) return null
  const target = toDotNotation(name)
  const byId = (id: string) => Array.from(root.querySelectorAll<HTMLElement>("[id]")).find((el) => el.id === id)
  for (const el of Array.from(root.querySelectorAll<Focusable>("[name]"))) {
    if (toDotNotation(el.getAttribute("name") ?? "") !== target) continue
    if (el.getAttribute("type") !== "hidden") return el
    // A composite control's submitted value (`FieldValue`) points at its visible control.
    const control = el.getAttribute("data-control")
    const visible = control ? byId(control) : undefined
    if (visible) return visible
  }
  return byId(name) ?? null
}

/**
 * Asks collapsed containers (a closed `Fieldset`, an inactive tab…) to show
 * `el`, so it can be focused. Containers listen for the `onu:reveal` event.
 */
export function revealField(el: HTMLElement) {
  el.dispatchEvent(new CustomEvent("onu:reveal", { bubbles: true }))
}

/**
 * Reveals, scrolls to and focuses a control. When a container has to open
 * first (it re-renders), focus follows on the next frames. Returns `true`
 * when focus moved or is scheduled.
 */
export function focusField(el: HTMLElement | null | undefined): boolean {
  if (!el) return false
  revealField(el)
  // A Radix checkbox / select keeps a hidden native input; focus its visible sibling instead.
  const target =
    el instanceof HTMLInputElement && el.getAttribute("aria-hidden") === "true"
      ? ((el.parentElement?.querySelector<HTMLElement>("button, [tabindex]") ?? el) as HTMLElement)
      : el
  const focus = () => {
    target.scrollIntoView?.({ block: "center", behavior: "smooth" })
    target.focus({ preventScroll: true })
  }
  if (!target.closest("[hidden]")) {
    focus()
    return document.activeElement === target
  }
  let tries = 0
  const retry = () => {
    if (!target.isConnected) return
    if (!target.closest("[hidden]")) focus()
    else if (++tries < 10) setTimeout(retry, 16)
  }
  setTimeout(retry, 0)
  return true
}

/** Focuses the first invalid control in `root`, in document order. */
export function focusFirstInvalid(root: HTMLElement | null, errors?: FormErrors | null): boolean {
  if (!root) return false
  const keys = new Set(errorEntries(errors).map(([name]) => toDotNotation(name)))
  const controls = Array.from(root.querySelectorAll<Focusable>("input, select, textarea, button, [aria-invalid]"))
  const first = controls.find((el) => {
    if (el.getAttribute("type") === "hidden" || el.getAttribute("type") === "submit") return false
    if (el.getAttribute("aria-invalid") === "true") return true
    const name = el.getAttribute("name")
    return !!name && keys.has(toDotNotation(name))
  })
  return focusField(first)
}
