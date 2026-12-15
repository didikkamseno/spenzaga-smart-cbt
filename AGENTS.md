# Project Architecture Rules

- Keep global school identity in Firebase Realtime Database at `/setting`, expose it through a shared React context, and render the persisted values in student/admin branding and certificates so updates stay consistent.
- Store question and paragraph editor content as HTML in the existing question fields; sanitize it through a shared utility before editing or rendering so legacy records and rich content remain compatible.
