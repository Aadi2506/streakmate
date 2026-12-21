## Description

Briefly describe the purpose of this PR and what changes have been introduced.

Related Issue(s): Fixes #

## Type of Change

- [ ] 🐛 Bug fix (non-breaking change which fixes an issue)
- [ ] ✨ New feature (non-breaking change which adds functionality)
- [ ] 💥 Breaking change (fix or feature that would cause existing functionality to change)
- [ ] 📝 Documentation update
- [ ] ⚙️ Infrastructure / CI / Build tooling
- [ ] 🔒 Security enhancement

## Architectural Checklist

- [ ] Layered domain design followed (`schema` -> `controller` -> `service` -> `repository`)
- [ ] Zero secrets or sensitive credentials committed
- [ ] Edge middleware routing and role checks verified
- [ ] Prisma schema updated and migrations applied cleanly if database models changed
- [ ] Standard JSON envelope used for API responses (`apiSuccess` / `apiError`)
- [ ] Rate limits and CSRF protection respected for new mutations

## Testing & Verification

- [ ] `npm run lint` passes without errors or warnings
- [ ] `npx tsc --noEmit` passes with 0 TypeScript errors
- [ ] `npx prisma validate` passes
- [ ] `npm run test` passes (all unit and integration tests)
- [ ] `npm run build` succeeds locally
- [ ] Tested in browser / manual smoke test executed

## Additional Notes

Add any deployment considerations, environment variable additions, or reviewer notes here.
