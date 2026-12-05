
# DataPilot - Claude Code Instructions

## Project Overview
Build DataPilot, an AI-powered Business Intelligence
and Decision Automation Platform.

## Architecture
- Frontend: React + Vite
- Backend: Python + FastAPI
- Database: PostgreSQL
- AI Agent: TrueForge
- AI Infrastructure: TrueFoundry, if required
- Data Analysis: Pandas

## Folder Ownership
- frontend/: Frontend development
- backend/: Backend development
- ai-engine/: AI agent development
- database/: Database development
- docs/: Project documentation
- tests/: Testing

## Development Rules
1. Inspect existing files before changing them.
2. Do not overwrite working code without explaining why.
3. Do not modify unrelated modules.
4. Keep frontend, backend and AI components modular.
5. Follow the agreed API contracts.
6. Validate all inputs on the backend.
7. Enforce permissions on the server side.
8. Never expose API keys or passwords.
9. Use read-only database access for AI analytics.
10. Require human approval before consequential actions.
11. Write tests for important functionality.
12. Explain changes and list modified files.

## Working Process
Before implementing a feature:
1. Understand the requirement.
2. Inspect the existing architecture.
3. Propose an implementation plan.
4. Identify affected files.
5. Wait for confirmation for large or risky changes.

After implementation:
1. Run relevant tests.
2. Check for errors.
3. Explain how to run the feature.
4. Update documentation when necessary.

## Collaboration
Do not change another module's architecture
or shared API contracts without team discussion.
