# Quick Setup Guide

## Prerequisites

Before you begin, ensure you have:
- Node.js 18 or higher installed
- An Anthropic API key from https://console.anthropic.com/

## Installation Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure API Key

Create a `.env` file in the project root:

```bash
cp .env.example .env
```

Edit `.env` and add your Anthropic API key:

```
ANTHROPIC_API_KEY=your_actual_api_key_here
```

### 3. Build the Project

```bash
npm run build
```

## Quick Start

### CLI Usage

Execute a simple task:
```bash
npm run cli run "Take a screenshot of my desktop"
```

Start interactive mode:
```bash
npm run cli interactive
```

Schedule a task:
```bash
npm run cli schedule "Check system updates" "0 9 * * *"
```

### Web UI

Start the web interface:
```bash
npm run ui
```

Then open http://localhost:3000 in your browser.

## Testing Without API Key

If you haven't added your API key yet, you can still:
- View the help menu: `npm run cli -- --help`
- See available commands: `npm run cli help`
- Read the documentation in README.md

## Optional: Install xdotool (Linux only)

For full mouse and keyboard control on Linux:

```bash
sudo apt-get install xdotool
```

## Next Steps

1. Read the full [README.md](README.md) for detailed documentation
2. Try the example tasks provided in the README
3. Explore the web UI at http://localhost:3000
4. Create your first scheduled task

## Troubleshooting

### "ANTHROPIC_API_KEY not found"
- Verify `.env` file exists in project root
- Check that the API key is correctly set in `.env`
- Make sure there are no extra spaces or quotes around the key

### Build Errors
- Run `npm install` again to ensure all dependencies are installed
- Delete `node_modules` and `package-lock.json`, then run `npm install` again

### Permission Errors (Linux/macOS)
- You may need to grant accessibility permissions for automation
- On Linux, ensure X11 is running
- Install xdotool for enhanced functionality

## Project Structure

```
computer-use-agent/
├── src/                  # Source code
│   ├── cli/             # Command-line interface
│   ├── core/            # Core agent logic
│   ├── types/           # TypeScript types
│   └── ui/              # Web interface
├── dist/                # Compiled JavaScript (after build)
├── .env                 # Your API key (create this)
├── .env.example         # Template for .env
├── package.json         # Project configuration
└── README.md           # Full documentation
```

## Available Scripts

- `npm run build` - Compile TypeScript to JavaScript
- `npm run cli` - Run the CLI (after building)
- `npm run ui` - Start the web UI (after building)
- `npm run dev:cli` - Run CLI in development mode
- `npm run dev:ui` - Run UI in development mode with auto-reload

## Security Reminder

⚠️ **IMPORTANT**: This agent has direct access to your computer with NO sandbox.
- Only run tasks you understand and trust
- Never share your API key
- Review scheduled tasks regularly
- Consider using a virtual machine for testing

## Getting Help

- Read the [README.md](README.md) for comprehensive documentation
- Check the [API Reference](README.md#api-reference) section
- Review example tasks and use cases
- See troubleshooting section in README.md

---

You're all set! Start with a simple task to test the agent:
```bash
npm run cli run "What applications are currently running?"
```
