# AGENTS.md — Specification-Driven Development

## 1. Development Philosophy

This project uses specification-driven,
documentation-first, multi-agent development.

Documentation defines the implementation contract.

Never begin substantial implementation without
an approved or architect-validated specification.

## 2. Model Assignment

| Role | Model | Reasoning |
|---|---|---|
| Architect | gpt-6.1-sol | medium |
| Developer | gpt-6-luna | medium |
| Tester | gpt-6-luna | medium |
| Reviewer | gpt-6.1-sol | medium |
| Release | gpt-6-luna | low |

Use native custom agents configured in
.codex/agents/.

## 3. Architect Responsibilities

The architect owns:

- Requirements analysis
- System architecture
- Technical decisions
- Feature specifications (FT)
- Function specifications (FN)
- Test specifications (TC)
- Dependency graph
- Task decomposition
- File ownership
- Acceptance criteria

Write all implementation contracts under docs/.

Mark specifications READY only when sufficiently
detailed for independent implementation.

## 4. Developer Responsibilities

The developer implements READY specifications.

Before implementation:

1. Read the assigned FT document.
2. Read referenced FN documents.
3. Read relevant architecture and conventions.
4. Check dependencies and file ownership.
5. Implement only the assigned scope.

The developer must not:

- Change architecture independently.
- Change public function contracts.
- Invent undocumented requirements.
- Modify unrelated files.
- Add unauthorized dependencies.
- Modify approved specifications.
- Weaken acceptance criteria or tests.

Report specification conflicts to the architect.

## 5. Execution Policy

1. Architect analyzes requirements.
2. Architect creates FT, FN and TC documents.
3. Architect validates implementation readiness.
4. Developer agents implement independent tasks.
5. Tester agents validate acceptance criteria.
6. Reviewer checks implementation against specs.
7. Developer agents fix reported defects.
8. Release agent verifies production output.

Execute independent tasks in parallel.

Serialize tasks with overlapping write scopes.

## 6. Context Management

Each developer receives only:

- Assigned task
- Relevant FT and FN documents
- Relevant source files
- Applicable coding conventions
- Acceptance criteria

Do not send the entire project context
unless necessary.

## 7. Escalation Policy

Escalate to the architect when:

- Specifications are ambiguous.
- Function contracts conflict.
- Architecture changes are required.
- Security-sensitive decisions are required.
- Two focused implementation attempts fail.

Do not repeatedly retry unresolved problems.

## 8. Documentation Ownership

The architect owns approved specifications.

Workers may propose changes but must not modify
approved contracts without architect authorization.

Update specification versions when contracts change.
Invalidate affected tasks and tests when necessary.

## 9. Quality Gates

A feature is DONE only when:

- Implementation matches its specification.
- All required acceptance criteria pass.
- Required tests pass.
- Reviewer approves the implementation.
- No unresolved critical or high defects remain.

Never fabricate validation results.

## 10. Model Availability

Verify actual runtime model availability.

If an assigned model is unavailable,
report the fallback explicitly.

Never claim model routing or subagent execution
that did not occur.

## Specification and Reference Example Policy

### Architect — GPT-6.1 Sol

For every significant feature, function, or component,
the architect must define:

- Unique specification ID.
- Objective and scope.
- File ownership.
- Public interface and type definitions.
- Input and output contracts.
- Expected behavior.
- Example usage with expected results.
- Edge cases and error handling.
- Acceptance criteria.
- Required tests.
- Relevant reference examples.

For complex logic, include pseudocode or a minimal
reference implementation when necessary.

Do not write complete production implementations
unless required for escalation or architectural proof.

### Reference Examples

Maintain reusable reference examples under docs/examples/.

Reference examples define approved coding patterns,
naming conventions, structure, and testing practices.

Examples must be minimal, consistent, and technically valid.

### Developer — GPT-6 Luna

Before implementation:

1. Read the assigned FT, FN, or CP specification.
2. Read relevant reference examples.
3. Verify interface and acceptance criteria.
4. Implement production code.
5. Implement or run required tests.
6. Report results with specification IDs.

Follow reference patterns without blindly copying code.

Do not modify approved contracts independently.
Do not introduce undocumented public behavior.

If a specification is incomplete, inconsistent,
or technically infeasible, escalate to the architect.

### Reviewer — GPT-6.1 Sol

Verify implementation against:

- Approved specifications.
- Public interfaces.
- Expected example outputs.
- Reference coding patterns.
- Acceptance criteria.
- Actual test results.

Reviewers must not approve incomplete implementations
or fabricated validation results.
