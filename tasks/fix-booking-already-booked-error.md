# Task: Fix "Already booked for this session" Error

## Objective
Investigate and fix the issue where users get "Already booked for this session" error when trying to book, and also fix the JWT token error in booking confirmation.

## Context
From the terminal logs, I can see:
1. Direct booking is working - it successfully created a booking for session `f764acce-04ad-4ce4-8388-effb974f7023`
2. When trying to book again for the same session with the same phone number, it correctly detects existing booking
3. There's also a JWT token error: "Bad 'options.expiresIn' option the payload already has an 'exp' property"

The user is getting "Already booked for this session" which suggests they may have already booked this session, or there's an issue with the booking detection logic.

## Requirements
- [ ] Investigate the booking detection logic in direct booking step
- [ ] Fix JWT token error in booking confirmation step
- [ ] Ensure users can book sessions they haven't already booked
- [ ] Test the complete booking flow

## Implementation Plan
1. Examine the direct booking step logic for existing booking detection
2. Check the booking confirmation step for JWT token issues
3. Fix any issues found
4. Test the booking flow end-to-end

## Files to Modify
- `steps/23-direct-booking.step.ts` - Fix booking detection logic
- `steps/08-booking-confirmation.step.ts` - Fix JWT token error

## Testing Plan
- [ ] Test booking a new session
- [ ] Test booking the same session twice (should show appropriate error)
- [ ] Test booking confirmation flow
- [ ] Verify JWT token generation works correctly

## Notes
The logs show the booking was created successfully, so the issue might be in the booking detection logic or the user is actually trying to book a session they've already booked.
