// Foundations
export { cn } from "./lib/utils"
export * from "./icons"
export * from "./providers/onu-provider"
export { Locale, useLocaleCode, type LocaleProps } from "./providers/locale"
export * from "./providers/theme-provider"
export { themeScript, type ResolvedTheme, type Theme, type ThemeScriptOptions } from "./providers/theme-script"
export {
  NAMESPACES,
  type Namespace,
  type Lines,
  type OnuLines,
  type ActiveLocale,
  type ActiveDateLocale,
  type Translate,
  type TranslateParams,
} from "./i18n/types"
export { onuTranslate } from "./i18n/translate"
export { en, dv, locales, BUILT_IN_LOCALES, type BuiltInLocaleCode } from "./locales"
export { useIsMobile } from "./hooks/use-mobile"
export { useMediaQuery, useCoarsePointer, useNoHover } from "./hooks/use-media-query"
export * from "./a11y"

// shadcn/ui primitives
export * from "./ui"

// Onu components. Where an Onu component extends a shadcn primitive of the same
// name, the Onu version is exported here; the primitive stays available from
// "@javaabu/onu/primitives".
export { Textarea, type TextareaProps } from "./components/inputs/textarea"
export { Spinner, type SpinnerProps } from "./components/loading/spinner"
export { Button, buttonVariants, type ButtonProps } from "./components/form/button"
export { ButtonGroup, type ButtonGroupProps } from "./components/form/button-group"
export { Label, type LabelProps } from "./components/form/label"
export { Toaster, type ToasterProps } from "./components/display/toast"
export { Accordion, type AccordionProps } from "./components/layout/accordion"
export { Card, type CardProps } from "./components/layout/card"
export { Tabs, type TabsProps } from "./components/layout/tabs"
export { Select, type SelectProps } from "./components/choice/select"
export { Checkbox, type CheckboxProps } from "./components/choice/checkbox"
export { RadioGroup, type RadioGroupProps } from "./components/choice/radio-group"
export { Switch, type SwitchProps } from "./components/choice/switch"
export { Carousel, type CarouselProps } from "./components/files/carousel"
export { Pagination, type PaginationProps } from "./components/listing/pagination"
export * from "./components/form"
export * from "./components/inputs"
export * from "./components/date"
export * from "./components/choice"
export * from "./components/files"
export * from "./components/listing"
export * from "./components/overlays"
export * from "./components/loading"
export * from "./components/layout"
export * from "./components/display"
