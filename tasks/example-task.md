# Task: Add Waitlist Feature

## Objective
Allow friends to join a waitlist when sessions are full, with automatic promotion when spots open.

## Context
Currently when sessions are full, friends get a "Session Full" message. We need to capture their interest and notify them when spots become available. This will improve user experience and ensure we don't lose potential participants.

## Requirements
- [ ] Add waitlist status to Booking model
- [ ] Create waitlist API endpoint
- [ ] Update booking flow to handle waitlist
- [ ] Add waitlist management to admin panel
- [ ] Send notifications when spots open
- [ ] Update frontend to show waitlist option

## Implementation Plan
1. Update Booking model with waitlist status
2. Create waitlist API endpoint
3. Update booking confirmation flow
4. Add admin waitlist management
5. Create notification system for waitlist promotions
6. Update frontend components

## Files to Modify
- `types/models.ts` - Add waitlist status to Booking interface
- `steps/04-book-from-link.step.ts` - Handle waitlist bookings
- `steps/05-cancel-from-link.step.ts` - Check for waitlist promotions
- `src/components/AdminPanel.tsx` - Add waitlist management
- `src/components/UserInterface.tsx` - Show waitlist option
- `agents-context/DATA_MODELS.md` - Document new booking status
- `agents-context/WORKFLOW_ARCHITECTURE.md` - Document waitlist flow
- `agents-context/API_REFERENCE.md` - Document waitlist endpoints

## Testing Plan
- [ ] Test booking when session is full
- [ ] Test waitlist promotion when someone cancels
- [ ] Test admin waitlist management
- [ ] Test SMS notifications for waitlist
- [ ] Test edge cases (multiple cancellations, etc.)

## Notes
Consider implementing a first-come-first-served waitlist system. Also consider adding a timeout for waitlist entries (e.g., 24 hours) to prevent stale entries.

## Context Files to Update
After implementation, update these context files:
- `agents-context/DATA_MODELS.md` - Add waitlist status documentation
- `agents-context/WORKFLOW_ARCHITECTURE.md` - Document waitlist event flow
- `agents-context/API_REFERENCE.md` - Add waitlist API endpoints
- `agents-context/FRONTEND_COMPONENTS.md` - Document waitlist UI components
