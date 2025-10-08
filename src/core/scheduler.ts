import * as cron from 'node-cron';
import { ScheduledTask, Task } from '../types';
import { ComputerUseAgent } from './agent';

export class TaskScheduler {
  private scheduledTasks: Map<string, { task: ScheduledTask; cronJob: cron.ScheduledTask }> = new Map();
  private agent: ComputerUseAgent;

  constructor(agent: ComputerUseAgent) {
    this.agent = agent;
  }

  scheduleTask(taskDescription: string, cronExpression: string): ScheduledTask {
    const scheduledTask: ScheduledTask = {
      id: this.generateScheduledTaskId(),
      task: {
        id: '',
        description: taskDescription,
        status: 'pending',
        createdAt: new Date()
      },
      schedule: cronExpression,
      enabled: true
    };

    if (!cron.validate(cronExpression)) {
      throw new Error(`Invalid cron expression: ${cronExpression}`);
    }

    const cronJob = cron.schedule(cronExpression, async () => {
      if (scheduledTask.enabled) {
        console.log(`[Scheduler] Running scheduled task: ${scheduledTask.id}`);
        scheduledTask.lastRun = new Date();
        
        try {
          const result = await this.agent.executeTask(taskDescription);
          scheduledTask.task = result;
          console.log(`[Scheduler] Task completed: ${scheduledTask.id}`);
        } catch (error) {
          console.error(`[Scheduler] Task failed: ${scheduledTask.id}`, error);
        }
      }
    });

    this.scheduledTasks.set(scheduledTask.id, { task: scheduledTask, cronJob });
    
    console.log(`[Scheduler] Task scheduled: ${scheduledTask.id} with cron: ${cronExpression}`);
    
    return scheduledTask;
  }

  unscheduleTask(taskId: string): boolean {
    const entry = this.scheduledTasks.get(taskId);
    if (entry) {
      entry.cronJob.stop();
      this.scheduledTasks.delete(taskId);
      console.log(`[Scheduler] Task unscheduled: ${taskId}`);
      return true;
    }
    return false;
  }

  enableTask(taskId: string): boolean {
    const entry = this.scheduledTasks.get(taskId);
    if (entry) {
      entry.task.enabled = true;
      console.log(`[Scheduler] Task enabled: ${taskId}`);
      return true;
    }
    return false;
  }

  disableTask(taskId: string): boolean {
    const entry = this.scheduledTasks.get(taskId);
    if (entry) {
      entry.task.enabled = false;
      console.log(`[Scheduler] Task disabled: ${taskId}`);
      return true;
    }
    return false;
  }

  listScheduledTasks(): ScheduledTask[] {
    return Array.from(this.scheduledTasks.values()).map(entry => entry.task);
  }

  getScheduledTask(taskId: string): ScheduledTask | undefined {
    return this.scheduledTasks.get(taskId)?.task;
  }

  private generateScheduledTaskId(): string {
    return `scheduled-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
