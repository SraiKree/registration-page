# Esports Registration Form

A modern, interactive registration form for esports teams with map preference ranking. Built with React, Vite, and Tailwind CSS.

## Prerequisites

Before running this project, ensure you have the following installed:

- **Node.js** (version 16.0 or higher)
- **npm** (comes with Node.js) or **yarn**
- **Git** (for cloning the repository)

## Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd esports-registration
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint


## Technologies Used

- **React 19** - Frontend framework
- **Vite** - Build tool and development server
- **Tailwind CSS** - Utility-first CSS framework
- **@dnd-kit** - Drag and drop functionality
- **PostCSS** - CSS processing
- **Autoprefixer** - CSS vendor prefixing

## Customization

### Styling

The project uses Tailwind CSS for styling. Key configuration files:
- `tailwind.config.js` - Tailwind configuration
- `src/index.css` - Global styles and Tailwind directives


## Form Data Structure

When submitted, the form collects:

```javascript
{
    squadName: "string",
    email: "string",
    players: ["string", "string", "string", "string", "string"],
    mapPreferences: [
        { map: "Lotus", priority: 1 },
        { map: "Bind", priority: 2 },
        // ... etc
    ]
}
```

