#!/usr/bin/env node

import { Command } from 'commander';
import dotenv from 'dotenv';
import { ComputerUseAgent } from '../core/agent';
import { TaskScheduler } from '../core/scheduler';
import * as fs from 'fs';
import * as path from 'path';

dotenv.config();

const program = new Command();

program
  .name('computer-agent')
  .description('Local computer use agent powered by Claude 4.5')
  .version('1.0.0');

program
  .command('run')
  .description('Execute a task using the computer use agent')
  .argument('<task>', 'Task description')
  .option('-m, --model <model>', 'Claude model to use', 'claude-sonnet-4-5')
  .option('-w, --width <width>', 'Display width in pixels', '1024')
  .option('-h, --height <height>', 'Display height in pixels', '768')
  .option('-t, --thinking <tokens>', 'Enable thinking with budget tokens')
  .option('-i, --iterations <max>', 'Maximum iterations', '25')
  .action(async (task: string, options: any) => {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      console.error('Error: ANTHROPIC_API_KEY not found in environment variables');
      console.error('Please create a .env file with your API key');
      process.exit(1);
    }

    console.log('\n🤖 Starting Computer Use Agent...\n');
    console.log(`Task: ${task}\n`);

    const agent = new ComputerUseAgent(apiKey, {
      model: options.model,
      displayWidth: parseInt(options.width),
      displayHeight: parseInt(options.height),
      thinkingBudget: options.thinking ? parseInt(options.thinking) : undefined,
      maxIterations: parseInt(options.iterations)
    });

    try {
      const result = await agent.executeTask(task);
      
      console.log('\n' + '='.repeat(80));
      console.log('✅ TASK COMPLETED');
      console.log('='.repeat(80));
      console.log(`\nStatus: ${result.status}`);
      console.log(`Duration: ${result.completedAt && result.startedAt ? 
        Math.round((result.completedAt.getTime() - result.startedAt.getTime()) / 1000) : 0}s`);
      console.log(`\nResult:\n${result.result || result.error}`);
      
      if (result.steps && result.steps.length > 0) {
        console.log(`\n📋 Steps executed: ${result.steps.length}`);
      }
      
      console.log('\n');
      
    } catch (error) {
      console.error('\n❌ Error executing task:', error);
      process.exit(1);
    }
  });

program
  .command('schedule')
  .description('Schedule a recurring task')
  .argument('<task>', 'Task description')
  .argument('<cron>', 'Cron expression (e.g., "0 9 * * *" for 9am daily)')
  .option('-m, --model <model>', 'Claude model to use', 'claude-sonnet-4-5')
  .action(async (task: string, cronExpression: string, options: any) => {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      console.error('Error: ANTHROPIC_API_KEY not found in environment variables');
      process.exit(1);
    }

    const agent = new ComputerUseAgent(apiKey, {
      model: options.model
    });
    
    const scheduler = new TaskScheduler(agent);
    
    try {
      const scheduledTask = scheduler.scheduleTask(task, cronExpression);
      
      const scheduleFile = path.join(process.cwd(), '.scheduled-tasks.json');
      let tasks: any[] = [];
      
      if (fs.existsSync(scheduleFile)) {
        tasks = JSON.parse(fs.readFileSync(scheduleFile, 'utf-8'));
      }
      
      tasks.push({
        id: scheduledTask.id,
        task: scheduledTask.task.description,
        schedule: scheduledTask.schedule,
        createdAt: scheduledTask.task.createdAt
      });
      
      fs.writeFileSync(scheduleFile, JSON.stringify(tasks, null, 2));
      
      console.log(`\n✅ Task scheduled successfully!`);
      console.log(`ID: ${scheduledTask.id}`);
      console.log(`Schedule: ${cronExpression}`);
      console.log(`Task: ${task}\n`);
      
    } catch (error) {
      console.error('\n❌ Error scheduling task:', error);
      process.exit(1);
    }
  });

program
  .command('list-schedules')
  .description('List all scheduled tasks')
  .action(() => {
    const scheduleFile = path.join(process.cwd(), '.scheduled-tasks.json');
    
    if (!fs.existsSync(scheduleFile)) {
      console.log('\nNo scheduled tasks found.\n');
      return;
    }
    
    const tasks = JSON.parse(fs.readFileSync(scheduleFile, 'utf-8'));
    
    if (tasks.length === 0) {
      console.log('\nNo scheduled tasks found.\n');
      return;
    }
    
    console.log('\n📅 Scheduled Tasks:\n');
    tasks.forEach((task: any, index: number) => {
      console.log(`${index + 1}. ID: ${task.id}`);
      console.log(`   Schedule: ${task.schedule}`);
      console.log(`   Task: ${task.task}`);
      console.log(`   Created: ${new Date(task.createdAt).toLocaleString()}\n`);
    });
  });

program
  .command('interactive')
  .description('Start interactive mode for executing tasks')
  .option('-m, --model <model>', 'Claude model to use', 'claude-sonnet-4-5')
  .action(async (options: any) => {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      console.error('Error: ANTHROPIC_API_KEY not found in environment variables');
      process.exit(1);
    }

    const readline = require('readline');
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    const agent = new ComputerUseAgent(apiKey, {
      model: options.model
    });

    console.log('\n🤖 Computer Use Agent - Interactive Mode');
    console.log('=========================================\n');
    console.log('Enter tasks to execute (type "exit" to quit)\n');

    const askTask = () => {
      rl.question('Task: ', async (task: string) => {
        if (task.toLowerCase() === 'exit') {
          console.log('\nGoodbye! 👋\n');
          rl.close();
          process.exit(0);
        }

        if (!task.trim()) {
          askTask();
          return;
        }

        console.log('\n🔄 Executing task...\n');
        
        try {
          const result = await agent.executeTask(task);
          console.log(`\n✅ Result: ${result.result || result.error}\n`);
        } catch (error) {
          console.error(`\n❌ Error: ${error}\n`);
        }
        
        askTask();
      });
    };

    askTask();
  });

program
  .command('config')
  .description('Show or set configuration')
  .option('--show', 'Show current configuration')
  .option('--set-key <key>', 'Set ANTHROPIC_API_KEY')
  .action((options: any) => {
    const envPath = path.join(process.cwd(), '.env');
    
    if (options.show) {
      if (fs.existsSync(envPath)) {
        const envContent = fs.readFileSync(envPath, 'utf-8');
        console.log('\n📝 Current Configuration:\n');
        console.log(envContent.replace(/ANTHROPIC_API_KEY=.+/, 'ANTHROPIC_API_KEY=***hidden***'));
        console.log('');
      } else {
        console.log('\nNo .env file found.\n');
      }
    }
    
    if (options.setKey) {
      const envContent = `ANTHROPIC_API_KEY=${options.setKey}\n`;
      fs.writeFileSync(envPath, envContent);
      console.log('\n✅ API key saved to .env file\n');
    }
    
    if (!options.show && !options.setKey) {
      console.log('\nUse --show to display config or --set-key to set API key\n');
    }
  });

program.parse();
