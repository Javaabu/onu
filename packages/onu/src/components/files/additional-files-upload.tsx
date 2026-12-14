"use client"

import * as React from "react"

import { Icon } from "../../icons/icon"
import { cn } from "../../lib/utils"
import type { ThaanaProp } from "../../thaana/use-thaana-field"
import { Badge } from "../../ui/badge"
import { Button } from "../../ui/button"
import { FormField, useFormField } from "../form/form-field"
import { TextInput } from "../inputs/text-input"
import { FileRow } from "./_file-row"
import { FileInput, type FileInputProps } from "./file-input"
import { withFormField, type InputFieldProps } from "../form/with-form-field"
import { registerEnglish } from "../../i18n/english"
import { file as en_file } from "../../locales/en/file"
import { useI18n } from "../../i18n/use-i18n"

registerEnglish({ file: en_file })

/** A file already attached to the record. */
export interface ExistingAttachment {
  id: string | number
  name: string
  url?: string
  size?: number
  type?: string
  thumbnailUrl?: string
  description?: string
}

/** A newly picked file with its display name and description. */
export interface NewAttachment {
  key: string
  file: File
  name: string
  description: string
}

export interface AdditionalFilesValue {
  /** Ids of existing attachments marked for removal. */
  removed: (string | number)[]
  /** New files to attach. */
  added: NewAttachment[]
}

export interface AdditionalFilesUploadProps
  extends
    InputFieldProps,
    Omit<React.ComponentProps<"div">, "defaultValue" | "onChange">,
    Pick<FileInputProps, "accept" | "maxSize" | "minSize" | "onReject"> {
  /** Attachments already saved on the record. */
  existing?: ExistingAttachment[]
  value: AdditionalFilesValue
  onToggleRemoved?: (id: ExistingAttachment["id"]) => void
  onAddFiles?: (files: File[]) => void
  onRemoveAdded?: (key: string) => void
  onUpdateAdded?: (key: string, patch: Partial<Pick<NewAttachment, "name" | "description">>) => void
  /** Ask for a display name per new file. Default `true`. */
  withName?: boolean
  /** Ask for a description per new file. Default `true`. */
  withDescription?: boolean
  /** Thaana typing in the name and description fields. */
  thaana?: ThaanaProp
  /** Available slots for new or restored attachments, resolved by the owner. */
  remaining?: number
  required?: boolean
  disabled?: boolean
  /** Accessible label for the picker. */
  "aria-label"?: string
  classNames?: { list?: string; item?: string; fields?: string; picker?: string; empty?: string }
}

const NO_FILES: File[] = []

/** Displays the supplied attachments and reports picker, removal and editing actions. */
export const AdditionalFilesUpload = /* @__PURE__ */ withFormField(AdditionalFilesUploadControl)

function AdditionalFilesUploadControl({
  existing = [],
  value: state,
  onToggleRemoved,
  onAddFiles,
  onRemoveAdded,
  onUpdateAdded,
  withName = true,
  withDescription = true,
  thaana,
  accept,
  maxSize,
  minSize,
  onReject,
  remaining,
  disabled: disabledProp,
  required: requiredProp,
  id,
  "aria-label": ariaLabel,
  className,
  classNames,
  ...props
}: AdditionalFilesUploadProps) {
  const { t } = useI18n()
  const field = useFormField()
  const disabled = disabledProp ?? field?.disabled
  const required = requiredProp ?? field?.required
  const pickerRef = React.useRef<HTMLInputElement>(null)
  const pendingRemoval = React.useRef<string | null>(null)
  const statusRef = React.useRef<HTMLDivElement>(null)
  const kept = existing.filter((a) => !state.removed.includes(a.id)).length
  const total = kept + state.added.length
  const previous = React.useRef(state)

  // Announce the committed result, including when the owner accepts only some picks.
  React.useEffect(() => {
    const before = previous.current
    previous.current = state
    if (before === state) return
    const toggled = existing.find((item) => before.removed.includes(item.id) !== state.removed.includes(item.id))
    if (toggled) {
      const removed = state.removed.includes(toggled.id)
      statusRef.current?.replaceChildren(
        t(removed ? "file.markedForRemoval" : "file.restoredFile", { name: toggled.name }),
      )
    } else if (state.added.length > before.added.length) {
      statusRef.current?.replaceChildren(t("file.filesAdded", { count: state.added.length - before.added.length }))
    } else if (state.added.length < before.added.length) {
      const removed = before.added.find((item) => !state.added.some((next) => next.key === item.key))
      if (removed) statusRef.current?.replaceChildren(t("file.removedFile", { name: removed.file.name }))
      if (removed?.key === pendingRemoval.current && document.activeElement === document.body)
        pickerRef.current?.focus()
      pendingRemoval.current = null
    }
  }, [existing, state, t])

  return (
    <div
      id={field ? undefined : id}
      data-slot="additional-files-upload"
      className={cn("gap-3 @container/attachments grid w-full", className)}
      {...props}
    >
      {existing.length || state.added.length ? (
        <ul aria-label={t("file.attachments")} className={cn("gap-2 grid", classNames?.list)}>
          {existing.map((attachment) => {
            const removed = state.removed.includes(attachment.id)
            return (
              <FileRow
                key={`existing-${attachment.id}`}
                data-attachment={String(attachment.id)}
                data-removed={removed || undefined}
                name={attachment.name}
                size={attachment.size}
                type={attachment.type}
                thumbnailUrl={attachment.thumbnailUrl}
                struck={removed}
                className={cn(removed && "border-dashed bg-muted/50", classNames?.item)}
                meta={
                  removed ? (
                    <Badge variant="outline" className="text-destructive">
                      {t("file.willBeRemoved")}
                    </Badge>
                  ) : attachment.description ? (
                    <span className="truncate">
                      <bdi>{attachment.description}</bdi>
                    </span>
                  ) : null
                }
                actions={
                  <>
                    {attachment.url && !removed ? (
                      <Button asChild variant="ghost" size="icon-sm">
                        <a
                          href={attachment.url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={t("file.openFile", { name: attachment.name })}
                        >
                          <Icon name="external-link" />
                        </a>
                      </Button>
                    ) : null}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      data-action
                      disabled={disabled || !onToggleRemoved || (removed && remaining === 0)}
                      aria-label={t(removed ? "file.restoreFile" : "file.removeFile", { name: attachment.name })}
                      onClick={() => onToggleRemoved?.(attachment.id)}
                    >
                      <Icon name={removed ? "restore" : "trash"} />
                    </Button>
                  </>
                }
              />
            )
          })}
          {state.added.map((item) => (
            <FileRow
              key={item.key}
              name={item.file.name}
              size={item.file.size}
              file={item.file}
              className={classNames?.item}
              meta={<Badge variant="secondary">{t("file.new")}</Badge>}
              actions={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  disabled={disabled || !onRemoveAdded}
                  aria-label={t("file.removeFile", { name: item.file.name })}
                  onClick={() => {
                    pendingRemoval.current = item.key
                    onRemoveAdded?.(item.key)
                  }}
                >
                  <Icon name="close" />
                </Button>
              }
            >
              {withName || withDescription ? (
                <div className={cn("gap-2 mt-1 @md/attachments:grid-cols-2 grid", classNames?.fields)}>
                  {withName ? (
                    <FormField label={t("file.displayName")} className="[&_label]:text-xs" disabled={disabled}>
                      <TextInput
                        value={item.name}
                        thaana={thaana}
                        readOnly={!onUpdateAdded}
                        onChange={(e) => onUpdateAdded?.(item.key, { name: e.target.value })}
                      />
                    </FormField>
                  ) : null}
                  {withDescription ? (
                    <FormField label={t("file.description")} className="[&_label]:text-xs" disabled={disabled}>
                      <TextInput
                        value={item.description}
                        thaana={thaana}
                        readOnly={!onUpdateAdded}
                        onChange={(e) => onUpdateAdded?.(item.key, { description: e.target.value })}
                      />
                    </FormField>
                  ) : null}
                </div>
              ) : null}
            </FileRow>
          ))}
        </ul>
      ) : (
        <p className={cn("text-sm text-muted-foreground", classNames?.empty)}>{t("file.noAttachments")}</p>
      )}

      <FileInput
        ref={pickerRef}
        name=""
        required={required}
        append
        value={NO_FILES}
        onFilesAdded={onAddFiles}
        onReject={onReject}
        accept={accept}
        maxSize={maxSize}
        minSize={minSize}
        maxFiles={remaining !== undefined ? total + remaining : undefined}
        countOffset={total}
        disabled={disabled}
        pickDisabled={!onAddFiles || remaining === 0}
        showList={false}
        aria-label={ariaLabel ?? (field?.labelId ? undefined : t("file.addFiles"))}
        buttonLabel={t("file.addFiles")}
        summary={
          remaining !== undefined
            ? t("file.countOfMax", { count: total, max: total + remaining })
            : t("file.attachmentCount", { count: total })
        }
        className={classNames?.picker}
      />
      <div ref={statusRef} role="status" aria-live="polite" className="sr-only" />
    </div>
  )
}
