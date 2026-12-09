"use client"

import * as React from "react"

import { cn } from "../../lib/utils"
import { Card, type CardProps } from "../layout/card"

export interface AuthShellProps extends Pick<
  CardProps,
  "description" | "footer" | "children" | "headingLevel" | "className" | "classNames"
> {
  title: React.ReactNode
  logo?: React.ReactNode
}

/** A named region for authentication screens. Applications supply the form and links. */
export function AuthShell({ title, logo, children, headingLevel = 2, ...props }: AuthShellProps) {
  const titleId = React.useId()
  return (
    <Card
      asChild
      centered
      width="sm"
      title={<span id={titleId}>{title}</span>}
      media={logo}
      headingLevel={headingLevel}
      {...props}
    >
      <section aria-labelledby={titleId}>
        <div className={cn("px-(--card-spacing)", props.classNames?.content)}>{children}</div>
      </section>
    </Card>
  )
}
