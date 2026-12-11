# SpendWise Expense Tracker

A responsive expense tracker built with React and Vite.

## Features
- Dashboard with income, expenses, balance and account totals
- Expense breakdown donut chart
- Daily expense list
- Add, edit and delete transactions
- Search transactions
- Add bank/cash accounts
- Working Settings and Profile panels
- Saves data in browser localStorage
- Indian Rupee (INR) formatting
- Responsive layout

## Requirements
- Node.js 18 or newer
- npm

## Run locally
1. Extract the project ZIP.
2. Open the extracted folder in VS Code.
3. Open the terminal in that folder.
4. Run:

   ```bash
   npm install
   npm run dev
   ```

5. Open the local URL printed by Vite (usually http://localhost:5173).

## Production build
Run `npm run build`. The generated website is placed in the `dist` folder.

## Project structure
```text
expense-tracker-complete/
├── index.html
├── package.json
├── vite.config.js
├── README.md
└── src/
    ├── App.jsx
    ├── App.css
    ├── index.css
    └── main.jsx
```

## Important note about bank accounts
Bank account names and balances are entered manually. This demo does not connect to real banks or retrieve live account information.
