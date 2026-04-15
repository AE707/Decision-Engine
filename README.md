# Tooling Decision Framework (Decision Engine)

This is a fully interactive, single-page web application (SPA) built with React and TypeScript. It implements the **Tooling Decision Framework**, designed to help teams make informed decisions on whether to **Build**, **Buy**, or **Retool** their software solutions based on a set of weighted criteria.

## Table of Contents

- [Features](#features)
- [Technologies Used](#technologies-used)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Running the Application](#running-the-application)
- [Usage](#usage)
- [Contributing](#contributing)
- [License](#license)

## Features

- **Interactive Scoring**: Users can select options for 8 different criteria, each contributing to a dynamic complexity score.
- **Dynamic Recommendations**: Based on the accumulated complexity score and specific criterion selections, the application provides a tailored recommendation for either Retool, SaaS CRM, or a Custom React App.
- **Visual Feedback**: A progress bar visually represents the complexity score, changing color to indicate different recommendation territories (Retool, SaaS, Custom React).
- **Context-Aware Explanations**: Detailed narrative explanations accompany each recommendation, adapting to the specific choices made by the user.
- **Responsive Design**: The application is designed to be fully responsive, providing an optimal viewing experience across various devices.
- **Client-Side Only**: The entire application runs client-side, requiring no backend infrastructure.

## Technologies Used

- **React**: A JavaScript library for building user interfaces.
- **TypeScript**: A typed superset of JavaScript that compiles to plain JavaScript.
- **Vite**: A fast build tool that provides an instant development server and bundles your code for production.
- **CSS**: For styling and layout, including responsive design principles.

## Project Structure

```
.
├── public/
│   └── vite.svg
├── src/
│   ├── App.css             # Main application styles
│   ├── App.tsx             # Core application logic, components, and scoring engine
│   ├── index.css           # Global styles and CSS reset
│   ├── main.tsx            # Entry point for React application
│   └── vite-env.d.ts       # TypeScript declaration for Vite environment
├── .gitignore              # Specifies intentionally untracked files to ignore
├── index.html              # Main HTML file
├── package.json            # Project dependencies and scripts
├── README.md               # This README file
├── tsconfig.json           # TypeScript configuration
├── tsconfig.app.json       # TypeScript configuration for the application
├── tsconfig.node.json      # TypeScript configuration for Node.js environment
└── vite.config.ts          # Vite build configuration
```

## Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

Make sure you have Node.js and npm (Node Package Manager) installed on your system.

- [Node.js](https://nodejs.org/)
- [npm](https://www.npmjs.com/get-npm)

### Installation

1. Clone the repository (or copy the files to your local directory):

   ```bash
   git clone <repository-url>
   cd DecisionEngine
   ```

2. Install the project dependencies:

   ```bash
   npm install
   ```

### Running the Application

To start the development server:

```bash
npm run dev
```

This will typically open the application in your browser at `http://localhost:5173`.

## Usage

Navigate through the criteria sections and select the options that best describe your project's requirements. The complexity score and recommendation will update in real-time. Use the "Reset all" button to clear your selections and start over.

## Contributing

Contributions are welcome! Please feel free to fork the repository, make your changes, and submit a pull request.

## License

This project is licensed under the MIT License - see the `LICENSE` file for details. (Note: A `LICENSE` file is not included in this project, but it's good practice to add one.)
