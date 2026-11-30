
# Space Mission Control System

**A RESTful backend for managing space missions, astronauts, launch vehicles, and mission operations.**

Developed as a team software engineering project for **DPST1093 at UNSW College**. This repository contains the TypeScript backend source code, automated tests, and API specification. It is a backend project, **not a deployed public website**.

## Project Overview

The system provides APIs for planning and managing a fictional space mission. It supports mission administration, astronaut management, launch vehicles, payload-related operations, and launch activities. The backend uses Express routes, validation logic, and a data persistence layer to support these features.

## Tech Stack

| Category | Technologies |
| --- | --- |
| Language | TypeScript, JavaScript |
| Backend | Node.js, Express |
| API | REST, JSON, Swagger / OpenAPI |
| Testing | Jest, TypeScript |
| Development | Git, GitLab, VS Code |

## Key Features

- **Mission management:** Create, view, update, list, and remove missions.
- **Astronaut management:** Create and manage astronauts, including assignment and unassignment operations.
- **Launch operations:** Manage launch vehicles, launch information, and astronaut allocation.
- **Validation and error handling:** Check requests and return appropriate HTTP error responses.
- **Data persistence:** Store and load application data.
- **AI-assisted astronaut chat:** An optional integration with OpenRouter for mission-related questions; requires a separate API key.

## My Contributions

As a member of the backend development team, I contributed to:

- Implementing assigned REST API endpoints and associated backend logic.
- Developing astronaut assignment and mission-related functionality.
- Adding input validation and working on testing and debugging.
- Collaborating through Git branches, merge requests, and code integration.

This was a **team project**; the repository includes work contributed by multiple team members.

## Repository Structure

```text
space-mission-control-system/
├── src/                # TypeScript backend implementation
├── tests/              # Jest test suites
├── assets/             # Project assets and diagrams
├── swagger.yaml        # API specification
├── package.json        # npm scripts and dependencies
├── package-lock.json   # Dependency lockfile
├── tsconfig.json       # TypeScript configuration
├── jest.config.js      # Jest configuration
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Guoyao67/space-mission-control-system.git
cd space-mission-control-system
```

### 2. Install Dependencies

```bash
npm ci
```

### 3. Start the Backend

```bash
npm start
```

By default, the backend listens locally on **port 3200**. Once the server is running, open **http://127.0.0.1:3200/docs** on the *same computer* to browse the Swagger API documentation.

> `127.0.0.1` is a local address, **not** a publicly hosted demo. The API documentation is available only while the backend is running on your computer.

### 4. Run Tests

Keep the backend server running. Open a second terminal in the project directory and run:

```bash
npm test -- --runInBand
```

You can also check TypeScript types without generating output:

```bash
npx tsc --noEmit
```

**Testing note:** In a previous local run, **335 of 336 tests passed**. The remaining AI-chat integration test returned HTTP 500 when the required external API key was not configured. This is not a claim that all tests pass in every environment.

## Optional AI Chat Configuration

The astronaut AI-chat endpoint calls OpenRouter. To enable it, provide a **new, valid key** as an environment variable before starting the server:

```bash
export OPENROUTER_API_KEY="YOUR_OWN_API_KEY"
npm start
```

Do not commit API keys, `.env` files containing secrets, or other credentials. The other backend features can be explored without enabling the optional AI-chat integration.

## Project Notes

- This repository showcases a **coursework backend implementation**, rather than a complete frontend application.
- It is intended for code review and local exploration, **not production deployment**. Review and update dependencies and configuration before exposing the service to the public internet.
- The original coursework was completed collaboratively as part of the **DPST1093 R10A_APPLE** team at UNSW College.

## Author

**Guoyao Hu**  
[GitHub](https://github.com/Guoyao67) · [Portfolio](https://guoyao67.github.io/guoyao-portfolio/)
