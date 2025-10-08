import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { ComputerUseAgent } from '../core/agent';
import { TaskScheduler } from '../core/scheduler';
import { Task } from '../types';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let agent: ComputerUseAgent;
let scheduler: TaskScheduler;
const taskHistory: Task[] = [];

const initializeAgent = () => {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY not found in environment variables');
  }
  agent = new ComputerUseAgent(apiKey);
  scheduler = new TaskScheduler(agent);
};

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.post('/api/task/execute', async (req, res) => {
  try {
    if (!agent) initializeAgent();
    
    const { task, config } = req.body;
    
    if (!task) {
      return res.status(400).json({ error: 'Task description is required' });
    }

    if (config) {
      agent = new ComputerUseAgent(process.env.ANTHROPIC_API_KEY!, config);
    }

    const result = await agent.executeTask(task);
    taskHistory.push(result);
    
    res.json(result);
  } catch (error) {
    console.error('Error executing task:', error);
    res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

app.get('/api/tasks/history', (req, res) => {
  res.json(taskHistory);
});

app.get('/api/tasks/:id', (req, res) => {
  const task = taskHistory.find(t => t.id === req.params.id);
  if (task) {
    res.json(task);
  } else {
    res.status(404).json({ error: 'Task not found' });
  }
});

app.post('/api/schedule/create', async (req, res) => {
  try {
    if (!scheduler) initializeAgent();
    
    const { task, cron } = req.body;
    
    if (!task || !cron) {
      return res.status(400).json({ error: 'Task and cron expression are required' });
    }

    const scheduledTask = scheduler.scheduleTask(task, cron);
    res.json(scheduledTask);
  } catch (error) {
    console.error('Error scheduling task:', error);
    res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

app.get('/api/schedule/list', (req, res) => {
  try {
    if (!scheduler) initializeAgent();
    const tasks = scheduler.listScheduledTasks();
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

app.delete('/api/schedule/:id', (req, res) => {
  try {
    if (!scheduler) initializeAgent();
    const success = scheduler.unscheduleTask(req.params.id);
    if (success) {
      res.json({ message: 'Task unscheduled successfully' });
    } else {
      res.status(404).json({ error: 'Scheduled task not found' });
    }
  } catch (error) {
    res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

app.patch('/api/schedule/:id/toggle', (req, res) => {
  try {
    if (!scheduler) initializeAgent();
    const { enabled } = req.body;
    
    const success = enabled 
      ? scheduler.enableTask(req.params.id)
      : scheduler.disableTask(req.params.id);
    
    if (success) {
      res.json({ message: `Task ${enabled ? 'enabled' : 'disabled'} successfully` });
    } else {
      res.status(404).json({ error: 'Scheduled task not found' });
    }
  } catch (error) {
    res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

app.listen(PORT, () => {
  console.log(`\n🚀 Computer Use Agent UI running at http://localhost:${PORT}`);
  console.log(`\n📝 API Endpoints:`);
  console.log(`   POST /api/task/execute - Execute a task`);
  console.log(`   GET  /api/tasks/history - Get task history`);
  console.log(`   POST /api/schedule/create - Schedule a task`);
  console.log(`   GET  /api/schedule/list - List scheduled tasks`);
  console.log(`\n   Press Ctrl+C to stop\n`);
});

export default app;
