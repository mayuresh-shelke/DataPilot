
# DataPilot - Claude Code Instructions

## Project Overview
DataPilot is an AI-powered Business Intelligence and Decision Automation platform developed for the Agentic AI × TrueFoundry hackathon track.

Selected problem statement: Data & Decision Automation.

The application enables businesses to analyse data using natural-language queries, generate reports, identify trends, forecast inventory demand, receive AI recommendations and maintain decision history.

## Architecture & Technology Stack
Frontend: React + Vite
Styling: Tailwind CSS
Backend: Python + FastAPI
Database: PostgreSQL
AI Agent Runtime: TrueForge
AI Infrastructure: TrueFoundry, where applicable
Data Processing: Pandas
Visualisation: Recharts
Version Control: Git + GitHub
Use official current documentation when implementing TrueForge and TrueFoundry integrations.

## Folder Ownership
frontend/: React user interface
backend/: REST APIs, authentication and business logic
ai-engine/: AI agents, tools, MCP and memory
database/: Database schemas, migrations and seed data
docs/: Architecture and development documentation
postman/: API testing collections

## Development Rules
Never modify unrelated modules without approval.
Follow the existing folder structure.
Do not duplicate existing components or services.
Keep frontend and backend API contracts consistent.
Use environment variables for secrets.
Never commit .env files or API credentials.
Validate all database queries.
Use read-only database permissions for AI analytics.
Enforce RBAC on backend endpoints.
Ensure organisation-level data isolation.
Require human approval for consequential business actions.
Write maintainable and modular code.
Add error handling and validation.
Add tests for implemented functionality.
Update documentation when architecture or API contracts change.
Never claim a feature is complete without testing it.

## Working Process
Before implementing a feature:
1. Understand the requirement.
2. Inspect the existing architecture.
3. Propose an implementation plan.
4. Identify affected files.
5. Wait for confirmation for large or risky changes.

##Claude code behaviour
Before changing files:
1. Inspect the existing project.
2. Understand the current implementation.
3. Identify dependencies.
4. Explain the proposed changes.
5. Identify files that will be modified.

After implementation:
1. Run relevant tests.
2. Run relevant tests & Check for errors.
3. Explain how to run the feature.
4. Explain manual verification steps.
5. Update documentation when necessary.
6. Update relevant documentation.
7. Summarise the changes.
8. List created and modified files.


## Collaboration
Do not change another module's architecture
or shared API contracts without team discussion.
Do not generate the entire application in one operation.

Work incrementally, one module at a time.