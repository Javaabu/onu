"use client"

import * as React from "react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../ui/alert-dialog"
import { registerEnglish } from "../../i18n/english"
import { form as en_form } from "../../locales/en/form"
import { useI18n } from "../../i18n/use-i18n"

registerEnglish({ form: en_form })

export interface UnsavedChangesDialogProps {
  open: boolean
  onStay: () => void
  onLeave: () => void
  title?: React.ReactNode
  message?: React.ReactNode
  className?: string
}

export function UnsavedChangesDialog({ open, onStay, onLeave, title, message, className }: UnsavedChangesDialogProps) {
  const { t } = useI18n()
  const returnFocus = React.useRef<HTMLElement | null>(null)
  return (
    <AlertDialog open={open}>
      <AlertDialogContent
        className={className}
        onEscapeKeyDown={onStay}
        onOpenAutoFocus={() => {
          returnFocus.current = document.activeElement as HTMLElement | null
        }}
        data-slot="unsaved-changes-dialog"
        onCloseAutoFocus={(event) => {
          // Opened without a trigger, so return focus to whatever had it.
          event.preventDefault()
          returnFocus.current?.focus()
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>{title ?? t("form.leaveTitle")}</AlertDialogTitle>
          <AlertDialogDescription>{message ?? t("form.leaveMessage")}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onStay}>{t("form.stay")}</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onLeave}>
            {t("form.leave")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
