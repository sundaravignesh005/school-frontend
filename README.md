# School ERP Frontend

Next.js 15 + TypeScript + Tailwind CSS

## Setup

```bash
# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend runs on: http://localhost:3001

## Login

Use demo credentials:
- Email: `admin@schoolerp.com`
- Password: `Admin@123`

## Project Structure

```
frontend/
├── src/
│   ├── app/
│   │   ├── login/          # Login page
│   │   ├── dashboard/      # Dashboard
│   │   └── globals.css     # Global styles
│   └── lib/
│       ├── api/            # API client
│       └── store/          # Zustand state
├── public/
└── package.json
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
