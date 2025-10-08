# Computer Use Agent

A powerful local computer automation agent powered by Claude 4.5 that can control your computer through natural language commands. Features both a CLI and web UI for executing and scheduling complex multistep tasks.

## Features

- **🤖 AI-Powered Computer Control**: Uses Anthropic's Claude 4.5 with computer use capabilities
- **💻 CLI Interface**: Execute tasks directly from the command line
- **🌐 Web UI**: Beautiful web interface for task management and monitoring
- **⏰ Task Scheduling**: Schedule recurring tasks using cron expressions
- **📸 Screenshot & Control**: Take screenshots, move mouse, click, type, and more
- **🔧 Extensible Tools**: Includes computer use, bash, and text editor tools
- **📊 Task History**: Track all executed tasks with detailed logs
- **🎯 Interactive Mode**: Step-by-step task execution with real-time feedback

## Prerequisites

- Node.js 18+ 
- TypeScript
- Anthropic API key (get one at https://console.anthropic.com/)
- Linux/macOS (for full computer control features)
- Optional: `xdotool` for enhanced mouse/keyboard control on Linux

## Installation

1. Clone or download this repository:
```bash
cd /path/to/computer-use-agent
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file with your Anthropic API key:
```bash
cp .env.example .env
```

4. Edit `.env` and add your API key:
```
ANTHROPIC_API_KEY=your_api_key_here
```

5. Build the project:
```bash
npm run build
```

## Usage

### CLI Commands

#### Execute a Task

Run a one-time task:
```bash
npm run cli run "Open Chrome and search for the weather in San Francisco"
```

With custom options:
```bash
npm run cli run "Take a screenshot of my desktop" --model claude-sonnet-4-5 --thinking 1024
```

Options:
- `-m, --model <model>`: Claude model to use (default: claude-sonnet-4-5)
- `-w, --width <width>`: Display width in pixels (default: 1024)
- `-h, --height <height>`: Display height in pixels (default: 768)
- `-t, --thinking <tokens>`: Enable thinking mode with token budget
- `-i, --iterations <max>`: Maximum iterations (default: 25)

#### Schedule a Task

Schedule a recurring task with cron:
```bash
npm run cli schedule "Check my inbox and summarize emails" "0 9 * * *"
```

Common cron patterns:
- `0 9 * * *` - Every day at 9 AM
- `*/30 * * * *` - Every 30 minutes
- `0 */2 * * *` - Every 2 hours
- `0 0 * * 1` - Every Monday at midnight

#### List Scheduled Tasks

View all scheduled tasks:
```bash
npm run cli list-schedules
```

#### Interactive Mode

Start an interactive session:
```bash
npm run cli interactive
```

Then enter tasks one by one. Type `exit` to quit.

#### Configuration

Manage configuration:
```bash
npm run cli config --show
npm run cli config --set-key YOUR_API_KEY
```

### Web UI

Start the web interface:
```bash
npm run ui
```

Then open your browser to http://localhost:3000

The web UI allows you to:
- Execute tasks with a visual interface
- Schedule recurring tasks
- View task history
- Manage scheduled tasks (enable/disable/delete)
- Monitor task execution in real-time

## Architecture

```
computer-use-agent/
├── src/
│   ├── cli/              # Command-line interface
│   │   └── index.ts      # CLI commands and logic
│   ├── core/             # Core functionality
│   │   ├── agent.ts      # Main agent with Claude API integration
│   │   ├── computer-tools.ts  # Computer control implementations
│   │   └── scheduler.ts  # Task scheduling logic
│   ├── types/            # TypeScript type definitions
│   │   └── index.ts      # Shared types and interfaces
│   └── ui/               # Web UI
│       ├── server.ts     # Express server with REST API
│       └── public/       # Static web assets
│           └── index.html # Web interface
├── .env                  # API key configuration (create from .env.example)
├── package.json          # Project dependencies and scripts
└── tsconfig.json         # TypeScript configuration
```

## How It Works

The agent uses Anthropic's computer use API to interact with your desktop:

1. **Agent Loop**: Sends your task to Claude 4.5 with computer use tools
2. **Tool Execution**: Claude decides which tools to use (screenshot, mouse, keyboard, etc.)
3. **Action Execution**: The agent executes the requested actions on your computer
4. **Iteration**: Results are sent back to Claude, which continues until the task is complete

### Available Computer Actions

- **screenshot**: Capture the current screen
- **left_click**, **right_click**, **middle_click**: Click at coordinates
- **double_click**, **triple_click**: Multiple clicks
- **mouse_move**: Move cursor to position
- **left_click_drag**: Drag between two points
- **type**: Type text
- **key**: Press keyboard keys (supports combinations like "ctrl+c")
- **scroll**: Scroll in any direction
- **wait**: Pause between actions

### Additional Tools

- **bash**: Execute shell commands
- **text_editor**: Create and edit files

## Examples

### CLI Examples

```bash
# Open a website
npm run cli run "Open Firefox and navigate to github.com"

# Take and save a screenshot
npm run cli run "Take a screenshot and save it to my desktop as screenshot.png"

# Search and summarize
npm run cli run "Search for 'TypeScript best practices' and summarize the top 3 results"

# Automated data entry
npm run cli run "Open the spreadsheet app and enter the data from data.txt"

# Schedule morning briefing
npm run cli schedule "Open my email and summarize unread messages" "0 8 * * 1-5"

# Schedule regular backups
npm run cli schedule "Create a backup of my Documents folder" "0 0 * * *"
```

### API Examples (for Web UI)

```javascript
// Execute a task
POST /api/task/execute
{
  "task": "Open Chrome and check my calendar",
  "config": {
    "model": "claude-sonnet-4-5",
    "thinkingBudget": 1024
  }
}

// Schedule a task
POST /api/schedule/create
{
  "task": "Check system updates",
  "cron": "0 12 * * *"
}

// Get task history
GET /api/tasks/history

// List scheduled tasks
GET /api/schedule/list
```

## Security Considerations

**⚠️ Important Security Notes:**

- This agent has direct access to your computer with NO sandbox
- Only run tasks you trust and understand
- Review the Anthropic computer use security guidelines
- Consider running in a virtual machine for sensitive operations
- Never share your API key or commit it to version control
- Be cautious with tasks involving sensitive data or credentials

The agent includes safeguards, but you are responsible for:
- Monitoring task execution
- Ensuring tasks don't access sensitive data
- Reviewing scheduled tasks regularly
- Understanding the actions the agent will take

## Configuration

### Environment Variables

Create a `.env` file:

```env
# Required
ANTHROPIC_API_KEY=your_api_key_here

# Optional
PORT=3000                    # Web UI port
MODEL=claude-sonnet-4-5      # Default model
MAX_TOKENS=4096              # Max response tokens
DISPLAY_WIDTH=1024           # Screen width
DISPLAY_HEIGHT=768           # Screen height
```

### Agent Configuration

Configure the agent programmatically:

```typescript
import { ComputerUseAgent } from './src/core/agent';

const agent = new ComputerUseAgent(apiKey, {
  model: 'claude-sonnet-4-5',
  maxTokens: 4096,
  displayWidth: 1280,
  displayHeight: 800,
  thinkingBudget: 1024,  // Enable thinking mode
  maxIterations: 25       // Prevent infinite loops
});
```

## Development

### Run in Development Mode

CLI development mode:
```bash
npm run dev:cli
```

Web UI development mode (with auto-reload):
```bash
npm run dev:ui
```

Watch mode for TypeScript:
```bash
npm run watch
```

### Build

```bash
npm run build
```

## Troubleshooting

### "ANTHROPIC_API_KEY not found"
- Make sure you created a `.env` file
- Verify your API key is correct
- Check the `.env` file is in the project root directory

### "Screenshot failed" or mouse/keyboard not working
- Install `xdotool` on Linux: `sudo apt-get install xdotool`
- On macOS, you may need to grant accessibility permissions
- The agent will log warnings but continue with simulated actions

### "Task stopped due to reaching maximum iteration limit"
- Increase `--iterations` or `maxIterations` in config
- Break complex tasks into smaller steps
- Review the task description for clarity

### Computer control features not working
- Ensure you have X11 display server running (Linux)
- Check system permissions for automation/accessibility
- Some actions may require `xdotool` or similar tools

## API Reference

### ComputerUseAgent

Main agent class for executing tasks.

```typescript
class ComputerUseAgent {
  constructor(apiKey: string, config?: AgentConfig)
  executeTask(taskDescription: string): Promise<Task>
}
```

### TaskScheduler

Handles task scheduling with cron expressions.

```typescript
class TaskScheduler {
  constructor(agent: ComputerUseAgent)
  scheduleTask(description: string, cronExpression: string): ScheduledTask
  unscheduleTask(taskId: string): boolean
  enableTask(taskId: string): boolean
  disableTask(taskId: string): boolean
  listScheduledTasks(): ScheduledTask[]
}
```

### ComputerTools

Low-level computer control implementations.

```typescript
class ComputerTools {
  constructor(width: number, height: number, displayNumber?: number)
  takeScreenshot(): Promise<string>
  executeAction(action: ComputerAction): Promise<string>
}
```

## Limitations

- Computer use is currently in beta
- Vision/screenshot accuracy may vary
- Some UI interactions may be unreliable
- Latency can be significant for complex tasks
- Not all applications may work perfectly
- Platform-specific limitations (Linux/macOS/Windows)

See Anthropic's [computer use documentation](https://docs.anthropic.com/en/docs/agents-and-tools/tool-use/computer-use-tool) for more details.

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## License

MIT

## Acknowledgments

- Built with [Anthropic's Claude API](https://www.anthropic.com/claude)
- Uses the [computer use tool](https://docs.anthropic.com/en/docs/agents-and-tools/tool-use/computer-use-tool)
- Powered by TypeScript, Express, and Node.js

## Support

For issues with:
- **This agent**: Open an issue on GitHub
- **Claude API**: Contact Anthropic support
- **Computer use feature**: See [Anthropic's documentation](https://docs.anthropic.com/)

---

**Built with ❤️ using Claude 4.5**
