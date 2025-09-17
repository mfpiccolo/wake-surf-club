# Task: Optimize Sessions API Performance

## Objective
Fix the slow sessions API call that's checking 60 days and making 60+ database calls when it should be super fast.

## Context
The `/api/sessions` endpoint is currently:
- Checking the next 60 days for sessions
- Making individual database calls for each day
- Loading ALL friends from the database
- Building rosters for each session
- This is causing the 2+ second delay

## Requirements
- [ ] Reduce the date range from 60 days to a reasonable amount (maybe 30 days or just next few weeks)
- [ ] Optimize database queries to be more efficient
- [ ] Cache frequently accessed data
- [ ] Make the API call super fast (< 200ms)

## Current Issues
1. **Line 71**: `getSessionDateRange(60)` - checking 60 days
2. **Line 70**: `await state.get('friends', '*')` - loading ALL friends
3. **Line 73-120**: Loop through 60 days making individual DB calls
4. **Line 84**: `getSessionBookings(state, session.id)` - individual booking queries

## Optimization Plan
1. Reduce date range to 30 days or next 4 weeks
2. Use batch queries instead of individual calls
3. Only load friends when needed
4. Add caching for frequently accessed data
5. Consider pagination for large datasets

## Files to Modify
- `steps/13-public-session-info.step.ts` - Main API endpoint
- `types/utils.ts` - Utility functions

## Testing Plan
- [ ] Test API response time before and after
- [ ] Verify all functionality still works
- [ ] Test with different amounts of data
- [ ] Check memory usage

## Notes
The API should be super fast for a simple sessions list. 60 days is overkill for a wake surf club that probably only has weekly sessions.
