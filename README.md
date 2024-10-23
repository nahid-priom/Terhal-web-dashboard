Here’s the updated `README.md` to reflect the extended folder structure based on the new image:

---

# Next 14 Folder Structure

This document describes the folder structure and organization of the **TERHAL-WEBSITE** project. The structure is designed to keep the project modular, scalable, and maintainable while ensuring ease of collaboration and development.

---

## Folder Structure Overview

```plaintext
.
├── /.github/workflows            # GitHub Actions workflows
│   └── main.yml                  # CI/CD pipeline configuration
├── /.husky                       # Git hooks setup (e.g., pre-commit, pre-push)
│   └── commit-msg                # Hook for enforcing commit message rules
├── /.storybook                   # Storybook configuration for component documentation
│   └── main.ts                   # Storybook's main configuration file
├── /.vscode                      # Visual Studio Code workspace settings
├── /node_modules                 # Dependencies installed via npm/yarn
├── /public                       # Publicly accessible assets
│   ├── favicon.ico               # Favicon for the website
│   └── images                    # Static images used on the site
│       └── better-stack-dark.png
├── /src                          # Main source code directory
│   ├── /app                      # Next.js pages and layout files
│   │   ├── layout.tsx            # Layout component for the website
│   │   └── page.tsx              # Main page of the app
│   ├── /components               # Reusable UI components
│   │   ├── /common               # Common reusable components
│   │   ├── /home                 # Components specific to the Home page
│   │   └── /offer                # Components specific to the Offer page
│   ├── /contexts                 # Global state management with React Context or Redux
│   │   └── store.ts              # Main store for global state
│   ├── /fonts                    # Font files for the project
│   ├── /lib                      # Utility libraries and helpers
│   │   ├── /auth                 # Authentication-related utilities
│   │   └── /db                   # Database connection or queries
│   ├── /locales                  # Localization files for i18n (internationalization)
│   ├── /services                 # API calls and business logic
│   ├── /styles                   # Global and component-specific styles (CSS/SCSS)
│   ├── /templates                # Page or component templates
│   │   ├── BaseTemplate.stories.tsx  # Storybook file for BaseTemplate
│   │   ├── BaseTemplate.test.tsx     # Unit tests for BaseTemplate
│   │   └── BaseTemplate.tsx          # Base template component
│   ├── /types                    # TypeScript types and interfaces
│   ├── /utils                    # Utility functions used across the project
│   └── /validations              # Validation logic (e.g., form validations with Yup/Joi)
├── /tests                        # Test directory
│   ├── /e2e                      # End-to-end tests (Cypress or Playwright)
│   ├── /integration              # Integration tests to ensure app modules work together
│   └── /unit                     # Unit tests for individual components/functions
├── .env                          # Environment variables for production
├── .env.development              # Environment variables for development
├── .env.local                    # Local environment variables
├── .env.production               # Environment variables for production environments
├── .env.test                     # Environment variables for testing
├── .eslint.json                  # ESLint configuration for linting the project
├── .gitignore                    # Files and directories to be ignored by git
├── bestOfBothStructure.md        # Documentation for the project's folder structure
├── eslint.config.mjs             # ESLint configuration file (module format)
├── next-env.d.ts                 # Next.js environment type declaration
├── next.config.mjs               # Next.js configuration file (module format)
├── package.json                  # Project dependencies and scripts
├── package-lock.json             # Locked versions of the dependencies
├── postcss.config.mjs            # PostCSS configuration file
├── README.md                     # Project README file (this file)
├── tailwind.config.ts            # TailwindCSS configuration file
└── tsconfig.json                 # TypeScript configuration file
```

---

## Folder Descriptions

### `/src`
- **Purpose**: The main source code directory where the app logic resides.
- **Subdirectories**:
  - `/app`: Contains Next.js page components, including `layout.tsx` for the global layout and `page.tsx` for the main landing page.
  - `/components`: Houses reusable components organized by feature or page (e.g., `common`, `home`, `offer`).
  - `/contexts`: Contains the global state management logic (e.g., React Context or Redux).
  - `/fonts`: Stores custom font files used throughout the app.
  - `/lib`: Includes utility functions, authentication, and database logic.
  - `/locales`: Contains translation files for i18n, useful for multilingual support.
  - `/services`: API calls and business logic are stored here.
  - `/styles`: Global styles and CSS/SCSS files to maintain the styling of the application.
  - `/templates`: Page or component templates, including storybook and test files.
  - `/types`: TypeScript types and interfaces are defined here to ensure strong typing.
  - `/utils`: Helper functions and general utility methods used throughout the project.
  - `/validations`: Form or data validation logic using libraries such as Yup or Joi.

### `/tests`
- **Purpose**: Test folder for different types of tests:
  - `/e2e`: End-to-end tests using tools like Cypress or Playwright to simulate real user behavior.
  - `/integration`: Integration tests to validate the cooperation of various app modules.
  - `/unit`: Unit tests to validate individual functions, utilities, or components.

### Root Config Files:
- `.env`, `.env.local`, `.env.development`, `.env.production`, `.env.test`: Different environment variable files for production, development, and testing.
- `.eslint.json` and `eslint.config.mjs`: ESLint configuration for enforcing coding standards and catching errors during development.
- `.gitignore`: Specifies files and folders that should be ignored by Git.
- `bestOfBothStructure.md`: Documentation related to the project folder structure.
- `next.config.mjs`: Next.js configuration file for setting custom settings like redirects, rewrites, etc.
- `package.json`: Project metadata and script definitions.
- `tailwind.config.ts`: TailwindCSS configuration file for defining custom design system or themes.
- `tsconfig.json`: TypeScript configuration file to set compiler options and project structure for type checking.

---

## How to Get Started

1. **Install Dependencies**:
   Run `npm install` or `yarn` to install all necessary packages.

2. **Run the App**:
   Use `npm run dev` or `yarn dev` to start the development server locally.

3. **Run Tests**:
   - For unit tests: `npm run test:unit`
   - For integration tests: `npm run test:integration`
   - For end-to-end tests: `npm run test:e2e`

4. **Storybook**:
   Run `npm run storybook` to launch the Storybook interface and see the components in isolation.

---

## Environment Variables

Different environment files are provided to handle specific configurations for:
- `.env.local`: Used for local development.
- `.env.development`: For development environments.
- `.env.production`: For production environments.
- `.env.test`: Used during testing.

---

This updated folder structure allows for a clear separation of concerns, ensuring that the project remains modular and maintainable as it scales.