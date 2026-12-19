# Web Scraping Monitoring Dashboard

A Vue 3-based web dashboard for monitoring scraped web content, managing source websites and keywords, and viewing scraping results through an external REST API.

## Features

- **Monitoring Dashboard:** Displays summary statistics for registered websites, configured keywords and collected results.
- **Scraped Results:** Presents collected records in a paginated data table with date and keyword filtering.
- **Website Management:** Add, update, delete and search registered source websites.
- **Keyword Management:** Manage scraping keywords through CRUD operations.
- **CSV Upload:** Import website information using CSV files.
- **Scheduled Scraping Configuration:** Configure the periodic scraping interval through the dashboard.
- **Automatic Refresh:** Refreshes dashboard results periodically.
- **Authentication:** Provides login, password recovery and token-based access control.

## Technology Stack

- Vue 3
- TypeScript
- Vuetify 3
- Pinia
- Vue Router
- Axios
- VueUse
- Vite

## Backend Integration

The dashboard is designed to communicate with a backend service through REST APIs for authentication, website and keyword management, scraping configuration and result retrieval.

The backend service and web-scraping engine are not currently included in this repository.

## Planned Backend Architecture

The backend extension is planned to provide an integrated web-scraping engine with asynchronous job processing, scheduled execution and persistent data storage.

The proposed architecture uses Node.js and Express.js for REST API services, Redis and BullMQ for background job processing, and PostgreSQL for storing scraped results and execution history.

### Architecture Diagram

```mermaid
flowchart TD
    A["Vue 3 Dashboard"]
    B["Node.js + Express<br/>API"]
    C["Redis + BullMQ"]
    D["Scraper Workers<br/>Cheerio /<br/>Playwright"]
    E[("PostgreSQL<br/>Database")]

    A -->|"REST API"| B
    B -->|"Create Jobs"| C
    C -->|"Process Jobs"| D
    D -->|"Save Results"| E
    B -->|"Retrieve Results & Status"| E
    E --> B
    B -->|"Return Data"| A
```

**Note:** This represents the proposed architecture. Backend implementation is planned and is not yet included in this repository.

### Database Schema (ER Diagram)
```mermaid
erDiagram
    User {
        Int id PK
        String emailAddress UK
        String firstName
        String lastName
        String passwordHash
        String roles
        String status
        DateTime createdAt
        DateTime updatedAt
    }

    Website {
        Int id PK
        String siteName
        String siteUrl
        DateTime createdAt
        DateTime updatedAt
    }

    Keyword {
        Int id PK
        String keywordName UK
        DateTime createdAt
        DateTime updatedAt
    }

    PeriodicTimer {
        Int id PK
        Int timerVal
        DateTime updatedAt
    }

    ScrapingExecution {
        Int id PK
        Int websiteId FK
        Int keywordId FK
        ScrapingStatus status
        DateTime startedAt
        DateTime finishedAt
        String errorMessage
        DateTime createdAt
    }

    ScrapingResult {
        Int id PK
        Int executionId FK
        String keyword
        String headerurl
        String headercontent
        DateTime createdAt
    }

    User ||--o{ ScrapingExecution : initiates
    Website ||--o{ ScrapingExecution : targets
    Keyword ||--o{ ScrapingExecution : searches
    ScrapingExecution ||--o{ ScrapingResult : produces
```

## Getting Started

### Prerequisites

- Node.js
- npm
- Access to a compatible backend API service

### Installation

```bash
git clone https://github.com/sumuongit/vue-web-scraping-dashboard.git
cd vue-web-scraping-dashboard
npm install
```

### Configuration

Configure the backend API base URL using an environment variable:

```env
VITE_BACKEND_URL=your_backend_api_url
```

Ensure the frontend API requests use this configuration consistently.

### Run the Development Server

```bash
npm run dev
```

### Build for Production

```bash
npm run build
```

## Project Scope

This repository contains the frontend dashboard and its API integration. Scraping operations, data collection and backend processing are handled by an external service.
