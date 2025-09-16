# Task: Fix Seed Data Issue

## Objective
Investigate and fix the seed data functionality that "doesn't do anything" - users report that running seed commands or using seed endpoints has no effect.

## Context
The user reports that seed data functionality is not working. This could be related to:
- The `pnpm seed` command not working properly
- The `/api/admin/seed-demo` endpoint not functioning
- Data not being persisted or accessible after seeding
- Missing environment setup or configuration

## Requirements
- [ ] Investigate current seed data implementation
- [ ] Test both `pnpm seed` script and API endpoint
- [ ] Identify specific issues preventing seed data from working
- [ ] Fix any bugs or configuration issues
- [ ] Verify seed data is properly stored and accessible
- [ ] Test end-to-end seed functionality

## Implementation Plan
1. Analyze current seed data implementation in `steps/20-seed-demo-data.step.ts`
2. Check the `scripts/seed-test-data.js` script functionality
3. Test the API endpoint `/api/admin/seed-demo`
4. Verify environment variables and configuration
5. Check if data is being stored in state correctly
6. Test data retrieval and display in admin panel
7. Fix any identified issues

## Files to Modify
- `steps/20-seed-demo-data.step.ts` - Main seed data API endpoint
- `scripts/seed-test-data.js` - Seed script for generating test data
- Potentially environment configuration files

## Testing Plan
- [ ] Test `pnpm seed` command execution
- [ ] Test `/api/admin/seed-demo` endpoint via API
- [ ] Verify data is stored in Motia state
- [ ] Check admin panel can display seeded data
- [ ] Test booking flow with seeded data
- [ ] Verify SMS functionality with seeded friends

## Notes
The seed data is critical for development and testing. It should create:
- Demo friends with valid phone numbers
- A test session for the next Tuesday
- Proper state storage for all entities
- Working booking links and admin tokens
