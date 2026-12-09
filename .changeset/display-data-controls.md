---
"@javaabu/onu": major
---

Replace ApiSelect with AsyncSelect and pass loadOptions(query, { page, signal }) returning { options, hasMore }. Supply existing labels via selectedOptions. Laravel endpoints, response parsing and caching belong in @javaabu/forms. Remove the Onu React Query peer and provider store.

Pass useListingState({ value, onValueChange }) to DataTable or ListingPage as state, or omit value for in-memory state. Move URL persistence into @javaabu/forms. Replace Pagination paginator with page, perPage, total and optional lastPage or hasNextPage.

Move SignInForm, RegisterForm, ForgotPasswordForm and ResetPasswordForm imports to @javaabu/forms. For custom forms, render Form inside AuthShell with title, logo, description and footer. Continue passing errors as a plain field map.
