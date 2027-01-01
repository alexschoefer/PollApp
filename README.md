# PollApp

PollApp is an Angular application for creating and answering surveys. Surveys and submitted votes are stored in Supabase. The survey page displays calculated results for each answer option.

> PollApp is an educational project. It does not include user accounts or login.

## Features

- Create surveys with a title, description, category, and optional end date
- Add questions with multiple answer options
- Allow single or multiple selections per question
- Browse published surveys and filter them by category
- Submit survey responses
- View percentages based on submitted responses
- Prevent another submission from the same browser using `localStorage`

## Tech Stack

- Angular 22
- TypeScript
- Reactive Forms and Angular Signals
- Supabase (PostgreSQL and Supabase JavaScript client)

## Requirements

- Node.js and npm
- A Supabase project with the `surveys` and `responses` tables

## Setup

Install the project dependencies:

```bash
npm install
```

Configure the Supabase connection in both environment files:

- `src/environments/environment.ts`
- `src/environments/environment.development.ts`

```ts
export const environment = {
  supabaseUrl: 'YOUR_SUPABASE_URL',
  supabasePublishableKey: 'YOUR_SUPABASE_PUBLISHABLE_KEY',
};
```

Start the development server:

```bash
npm start
```

Open `http://localhost:4200/` in your browser. The app reloads automatically when source files change.

## Data Model

PollApp uses two tables.

### `surveys`

Stores survey information such as the title, description, category, end date, and publication status. Questions and their answer options are stored together in the `questions` JSONB column.

### `responses`

Stores submitted responses. Each response references a survey and contains selected option IDs grouped by question:

```ts
{
  survey_id: number;
  answers: {
    question_id: string;
    option_ids: string[];
  }[];
}
```

## Project Structure

```text
src/app/
├── core/
│   ├── interfaces/    # Survey, question, answer, and vote types
│   └── services/      # Supabase, survey, and vote services
├── features/
│   ├── landing-page/  # Landing page and survey overview
│   ├── surveys/       # Survey creation, details, and results
│   ├── questions/     # Question components
│   └── answers/       # Answer components
└── shared/
    ├── components/    # Reusable UI components
    ├── constants/     # Shared values such as survey categories
    └── pipes/         # Display formatting, including percentages
```

## Voting Without Login

Because PollApp has no login, `localStorage` records whether a survey has already been submitted from the current browser. This is a simple browser-level restriction, not a way to identify a person. A different browser or cleared browser storage can submit another response.

## Other Commands

Create a production build:

```bash
npm run build
```

Run the unit tests:

```bash
npm test
```

## Angular CLI Resources

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 22.2.5. For Angular CLI commands and documentation, see the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli).