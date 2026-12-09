import type { ChoiceOption } from "@javaabu/onu"

export const atolls: ChoiceOption[] = [
  { value: "HA", label: "Haa Alif", description: "ހއ" },
  { value: "K", label: "Kaafu", description: "ކ" },
  { value: "AA", label: "Alif Alif", description: "އއ" },
  { value: "L", label: "Laamu", description: "ލ" },
  { value: "GDh", label: "Gaafu Dhaalu", description: "ގދ" },
  { value: "Gn", label: "Gnaviyani", description: "ޏ" },
  { value: "S", label: "Seenu", description: "ސ" },
]

export const islandsByAtoll: Record<string, ChoiceOption[]> = {
  HA: [
    { value: "dhidhdhoo", label: "Dhidhdhoo" },
    { value: "ihavandhoo", label: "Ihavandhoo" },
    { value: "kelaa", label: "Kelaa" },
  ],
  K: [
    { value: "male", label: "Malé" },
    { value: "hulhumale", label: "Hulhumalé" },
    { value: "villimale", label: "Villimalé" },
    { value: "maafushi", label: "Maafushi" },
    { value: "thulusdhoo", label: "Thulusdhoo" },
  ],
  AA: [
    { value: "rasdhoo", label: "Rasdhoo" },
    { value: "ukulhas", label: "Ukulhas" },
  ],
  L: [
    { value: "fonadhoo", label: "Fonadhoo" },
    { value: "gan-l", label: "Gan" },
  ],
  GDh: [
    { value: "thinadhoo", label: "Thinadhoo" },
    { value: "gadhdhoo", label: "Gadhdhoo" },
  ],
  Gn: [{ value: "fuvahmulah", label: "Fuvahmulah" }],
  S: [
    { value: "hithadhoo", label: "Hithadhoo" },
    { value: "feydhoo", label: "Feydhoo" },
    { value: "maradhoo", label: "Maradhoo" },
    { value: "meedhoo", label: "Meedhoo" },
  ],
}

export const islands: ChoiceOption[] = Object.entries(islandsByAtoll).flatMap(([atoll, list]) =>
  list.map((i) => ({ ...i, group: atolls.find((a) => a.value === atoll)?.label })),
)

export const dvIslands: ChoiceOption[] = [
  { value: "male", label: "މާލެ" },
  { value: "hulhumale", label: "ހުޅުމާލެ" },
  { value: "addu", label: "އައްޑޫ" },
  { value: "fuvahmulah", label: "ފުވައްމުލައް" },
  { value: "kulhudhuffushi", label: "ކުޅުދުއްފުށި" },
  { value: "thinadhoo", label: "ތިނަދޫ" },
]

export const ministries = [
  "Ministry of Education",
  "Ministry of Health",
  "Ministry of Finance",
  "Ministry of Housing",
  "Ministry of Tourism",
  "Ministry of Youth, Sports and Community Empowerment",
  "Ministry of Islamic Affairs",
  "Ministry of Fisheries and Ocean Resources",
]

export const permissions: ChoiceOption[] = [
  { value: "users.view", label: "View users" },
  { value: "users.create", label: "Create users" },
  { value: "users.edit", label: "Edit users" },
  { value: "users.delete", label: "Delete users", description: "Moves users to the trash" },
  { value: "applications.view", label: "View applications" },
  { value: "applications.approve", label: "Approve applications" },
  { value: "payments.view", label: "View payments" },
  { value: "payments.refund", label: "Refund payments" },
  { value: "settings.edit", label: "Edit settings" },
  { value: "root", label: "Super admin", disabled: true, description: "Assigned by Javaabu only" },
]
