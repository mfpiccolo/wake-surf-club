# Tasks Directory

This directory contains task documentation for the Tuesday Wake Surf Club project. Each task should be documented here before implementation begins.

## Task File Naming Convention

Use kebab-case and be descriptive:
- `add-waitlist-feature.md`
- `fix-sms-delivery-issue.md`
- `update-booking-flow.md`
- `add-admin-analytics.md`

## Task File Template

```markdown
# Task: [Brief Description]

## Objective
[What needs to be accomplished]

## Context
[Why this task is needed, related issues, etc.]

## Requirements
- [ ] Requirement 1
- [ ] Requirement 2
- [ ] Requirement 3

## Implementation Plan
1. Step 1
2. Step 2
3. Step 3

## Files to Modify
- `path/to/file1.ts`
- `path/to/file2.tsx`

## Testing Plan
- [ ] Test scenario 1
- [ ] Test scenario 2

## Notes
[Any additional context or considerations]

## Context Files to Update
After implementation, update these context files:
- `agents-context/FILE.md` - What to update
```

## Workflow

1. **Create task file** before starting any work
2. **Read context files** in `agents-context/` folder
3. **Implement changes** following the plan
4. **Update context files** to reflect changes
5. **Test thoroughly** with real data
6. **Mark task as complete** in the task file

## Examples

- `example-task.md` - Shows the complete format
- `add-waitlist-feature.md` - Example of a new feature
- `fix-booking-bug.md` - Example of a bug fix
- `update-sms-templates.md` - Example of a content update

## Important Notes

- **Always create a task file first** - This ensures proper planning
- **Update context files after changes** - Keeps documentation current
- **Test with real data** - Use `pnpm seed` for test data
- **Follow existing patterns** - Maintain consistency
- **Consider SMS integration** - Many features need notifications
