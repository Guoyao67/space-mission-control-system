# Space Mission Control System

A RESTful backend for managing space missions, astronauts,
launch vehicles, and mission operations.

## Tech Stack
- TypeScript / JavaScript
- Node.js / Express
- REST APIs
- Jest
- Git / GitLab

## Features
- Space mission management
- Astronaut management and assignment
- Launch vehicle and payload management
- Input validation and error handling
- Data storage and persistence
- AI-assisted astronaut chat integration

## My Contributions
- Implemented assigned backend REST API operations.
- Developed astronaut assignment and mission-related logic.
- Worked on input validation, testing, and debugging.
- Collaborated with teammates using Git and Merge Requests.

## Project Background
Developed as part of a team software engineering project
at UNSW College.

This repository contains the backend source code
of our UNSW College team project.


## Getting Started

### Prerequisites
- Node.js and npm

### Installation

```bash
git clone https://github.com/Guoyao67/space-mission-control-system.git
cd space-mission-control-system
npm ci
```

### Start the Backend

```bash
npm start
```

The server runs at http://127.0.0.1:3200.

### API Documentation

Open http://127.0.0.1:3200/docs to view the Swagger API documentation.

### Running Tests

Keep the backend server running and open another terminal:

```bash
npm test -- --runInBand
```

Note: The AI chat integration requires a separately configured
OPENROUTER_API_KEY environment variable. Without it, the
corresponding integration test may fail.

This is an academic team project and is not intended
for production deployment.

