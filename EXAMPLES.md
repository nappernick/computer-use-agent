# Example Tasks and Use Cases

This document provides practical examples of tasks you can execute with the Computer Use Agent.

## Basic Examples

### Information Gathering

```bash
# Check the current time and date
npm run cli run "What time is it and what's today's date?"

# List running applications
npm run cli run "What applications are currently open on my computer?"

# Check system information
npm run cli run "Check my system information and tell me the OS version"
```

### File Operations

```bash
# Create a file
npm run cli run "Create a text file on my desktop called notes.txt with the content 'Hello World'"

# Find files
npm run cli run "Search for all PDF files in my Documents folder"

# Organize files
npm run cli run "Create folders for organizing my Downloads by file type"
```

### Web Browsing

```bash
# Open and search
npm run cli run "Open Firefox and search for 'TypeScript best practices'"

# Navigate to website
npm run cli run "Open Chrome and navigate to github.com"

# Research task
npm run cli run "Search for the latest news about AI and summarize the top 3 articles"
```

### Screenshots

```bash
# Take screenshot
npm run cli run "Take a screenshot and save it to my desktop as screenshot.png"

# Capture specific window
npm run cli run "Take a screenshot of my browser window"
```

## Intermediate Examples

### Data Entry

```bash
# Fill form
npm run cli run "Open the spreadsheet app and enter today's date in cell A1"

# Copy data
npm run cli run "Copy the data from data.txt and paste it into a new spreadsheet"
```

### Application Control

```bash
# Open and configure
npm run cli run "Open VS Code and create a new Python file called hello.py"

# Multiple steps
npm run cli run "Open Calculator, add 125 + 378, and tell me the result"
```

### System Management

```bash
# Check updates
npm run cli run "Open the system settings and check for software updates"

# Monitor resources
npm run cli run "Open the system monitor and tell me the current CPU usage"
```

## Advanced Examples

### Automated Workflows

```bash
# Morning routine
npm run cli run "Open my email client, check for unread messages, and summarize the important ones"

# Report generation
npm run cli run "Create a new document and write a summary of my open browser tabs"

# Backup task
npm run cli run "Create a backup folder with today's date and copy my Documents folder into it"
```

### Research Tasks

```bash
# Comparative research
npm run cli run "Search for reviews of the top 3 project management tools and compare their features"

# Data collection
npm run cli run "Go to weather.com and tell me the forecast for the next 3 days"

# Market research
npm run cli run "Search for the current price of Bitcoin and Ethereum and compare them"
```

### Scheduled Tasks

```bash
# Daily morning briefing
npm run cli schedule "Check my email and summarize unread messages" "0 8 * * 1-5"

# Hourly system check
npm run cli schedule "Check system resources and log if CPU > 80%" "0 * * * *"

# Weekly backup
npm run cli schedule "Create a timestamped backup of my Documents" "0 0 * * 0"

# Daily news summary
npm run cli schedule "Search for today's tech news and create a summary" "0 9 * * *"

# Regular cleanup
npm run cli schedule "Empty the Downloads folder of files older than 30 days" "0 0 * * 1"
```

## Interactive Mode Examples

Start interactive mode:
```bash
npm run cli interactive
```

Then try these tasks one by one:

```
Task: Open my browser
Task: Navigate to github.com
Task: Search for "TypeScript tutorials"
Task: Tell me what the first result is
Task: exit
```

## Web UI Examples

Start the UI:
```bash
npm run ui
```

### Example Tasks to Try in UI

1. **Quick Screenshot**
   - Task: "Take a screenshot of my current screen"
   - Execute and see the result

2. **Browser Automation**
   - Task: "Open Chrome, go to wikipedia.org, and search for 'Artificial Intelligence'"
   - Watch the agent work through the steps

3. **File Management**
   - Task: "List all files in my Downloads folder"
   - Review the output in task history

4. **Scheduled Email Check**
   - Task: "Check my inbox for unread emails and count them"
   - Schedule: "0 */2 * * *" (every 2 hours)
   - Enable the scheduled task

## Complex Multistep Examples

### Research and Summarize

```bash
npm run cli run "Search for 'best restaurants in San Francisco', visit the top 3 results, and create a summary document on my desktop with the restaurant names, ratings, and specialties"
```

### Automated Testing

```bash
npm run cli run "Open the calculator app, test basic arithmetic operations (addition, subtraction, multiplication, division), and log the results"
```

### Content Creation

```bash
npm run cli run "Create a new text document called 'meeting-notes.txt' with the following sections: Attendees, Agenda, Discussion Points, and Action Items"
```

### System Monitoring

```bash
npm run cli run "Check the current system time, CPU usage, memory usage, and disk space, then create a log file with this information"
```

## Tips for Creating Effective Tasks

### Be Specific

❌ Bad: "Check email"
✅ Good: "Open Gmail, check for unread emails, and tell me how many there are"

### Break Down Complex Tasks

❌ Bad: "Do my work for me"
✅ Good: "Open the project folder, find all JavaScript files, and count the total lines of code"

### Provide Context

❌ Bad: "Update the document"
✅ Good: "Open the document called report.txt on my desktop and add today's date at the top"

### Use Clear Action Verbs

✅ Examples:
- "Open..."
- "Search for..."
- "Create..."
- "Copy..."
- "Navigate to..."
- "Check..."
- "Tell me..."

## Cron Expression Examples

Common scheduling patterns:

```bash
# Every minute
"* * * * *"

# Every 5 minutes
"*/5 * * * *"

# Every hour
"0 * * * *"

# Every day at 9 AM
"0 9 * * *"

# Every weekday at 8 AM
"0 8 * * 1-5"

# Every Monday at 10 AM
"0 10 * * 1"

# First day of month at midnight
"0 0 1 * *"

# Every 6 hours
"0 */6 * * *"
```

## Safety Reminders

When creating tasks:

1. **Start Simple**: Test basic tasks before complex ones
2. **Review First**: Understand what the agent will do
3. **Monitor Execution**: Watch the first few runs of scheduled tasks
4. **Set Limits**: Use iteration limits for potentially long tasks
5. **Test in Safe Environment**: Try new tasks in a test directory first

## Getting Creative

The agent can handle creative combinations:

```bash
# Productivity
npm run cli run "Create a folder structure for a new TypeScript project with src, dist, and tests folders"

# Learning
npm run cli run "Search for a TypeScript tutorial, open the first result, and summarize the key concepts"

# Automation
npm run cli run "Check if there are any new files in Downloads, and if so, organize them by file type"

# Documentation
npm run cli run "Create a README.md file in the current directory with sections for Description, Installation, and Usage"
```

## Need More Ideas?

Ask the agent itself:

```bash
npm run cli run "Suggest 5 useful automation tasks that a computer use agent could help with"
```

---

Remember: The agent works best with clear, specific instructions. Start with simple tasks and build up to more complex automation!
