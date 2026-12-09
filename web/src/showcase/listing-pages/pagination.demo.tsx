import * as React from "react"
import { Pagination } from "@javaabu/onu"

import { DemoPage, DemoSection } from "../../components/demo"
import { noun } from "./_data"

export const meta = { title: "Pagination", group: "Listing pages", order: 6 }

export default function PaginationDemo() {
  const [page, setPage] = React.useState(2)
  const [perPage, setPerPage] = React.useState(25)
  const [numbered, setNumbered] = React.useState(7)
  return (
    <DemoPage>
      <DemoSection title="Previous / Next with rows per page" className="block">
        <Pagination
          numbered={false}
          page={page}
          perPage={perPage}
          total={312}
          noun={noun}
          onPageChange={setPage}
          onPerPageChange={(n) => {
            setPerPage(n)
            setPage(1)
          }}
        />
      </DemoSection>
      <DemoSection
        title="Numbered pages"
        description="Collapses to “Page 7 of 32” in narrow containers."
        className="block"
      >
        <Pagination numbered page={numbered} perPage={10} total={312} noun={noun} onPageChange={setNumbered} />
      </DemoSection>
      <DemoSection title="Unknown total" className="block">
        <Pagination page={page} perPage={15} hasNextPage onPageChange={setPage} />
      </DemoSection>
    </DemoPage>
  )
}
