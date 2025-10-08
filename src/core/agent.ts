import Anthropic from '@anthropic-ai/sdk';
import { ComputerTools } from './computer-tools';
import { AgentConfig, Message, Task, TaskStep } from '../types';

export class ComputerUseAgent {
  private client: Anthropic;
  private computerTools: ComputerTools;
  private config: AgentConfig;

  constructor(apiKey: string, config?: Partial<AgentConfig>) {
    this.client = new Anthropic({ apiKey });
    
    this.config = {
      model: config?.model || 'claude-sonnet-4-5',
      maxTokens: config?.maxTokens || 4096,
      displayWidth: config?.displayWidth || 1024,
      displayHeight: config?.displayHeight || 768,
      displayNumber: config?.displayNumber || 1,
      thinkingBudget: config?.thinkingBudget,
      maxIterations: config?.maxIterations || 25
    };

    this.computerTools = new ComputerTools(
      this.config.displayWidth,
      this.config.displayHeight,
      this.config.displayNumber
    );
  }

  async executeTask(taskDescription: string): Promise<Task> {
    const task: Task = {
      id: this.generateTaskId(),
      description: taskDescription,
      status: 'running',
      createdAt: new Date(),
      startedAt: new Date(),
      steps: []
    };

    try {
      const messages: Message[] = [
        {
          role: 'user',
          content: taskDescription
        }
      ];

      const result = await this.agentLoop(messages, task);
      
      task.status = 'completed';
      task.completedAt = new Date();
      task.result = result;
      
      return task;
    } catch (error) {
      task.status = 'failed';
      task.completedAt = new Date();
      task.error = error instanceof Error ? error.message : String(error);
      return task;
    }
  }

  private async agentLoop(messages: Message[], task: Task): Promise<string> {
    const tools = this.getTools();
    const betaFlag = 'computer-use-2025-01-24';
    
    let iterations = 0;
    let finalResponse = '';

    while (iterations < this.config.maxIterations) {
      iterations++;
      
      console.log(`\n[Iteration ${iterations}] Calling Claude API...`);

      const requestParams: any = {
        model: this.config.model,
        max_tokens: this.config.maxTokens,
        messages: this.formatMessages(messages),
        tools,
        betas: [betaFlag]
      };

      if (this.config.thinkingBudget) {
        requestParams.thinking = {
          type: 'enabled',
          budget_tokens: this.config.thinkingBudget
        };
      }

      const response = await this.client.beta.messages.create(requestParams);

      console.log(`Stop reason: ${response.stop_reason}`);

      messages.push({
        role: 'assistant',
        content: response.content
      });

      const toolResults: any[] = [];
      let hasToolUse = false;

      for (const block of response.content) {
        if (block.type === 'thinking') {
          console.log(`[Thinking] ${block.thinking}`);
          this.addTaskStep(task, iterations, 'thinking', true, block.thinking);
        } else if (block.type === 'text') {
          console.log(`[Text Response] ${block.text}`);
          finalResponse = block.text;
          this.addTaskStep(task, iterations, 'response', true, block.text);
        } else if (block.type === 'tool_use') {
          hasToolUse = true;
          console.log(`[Tool Use] ${block.name}:`, JSON.stringify(block.input, null, 2));
          
          try {
            const result = await this.executeToolCall(block.name, block.input);
            
            toolResults.push({
              type: 'tool_result',
              tool_use_id: block.id,
              content: result
            });
            
            this.addTaskStep(task, iterations, `tool:${block.name}`, true, JSON.stringify(block.input));
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            console.error(`[Tool Error] ${errorMessage}`);
            
            toolResults.push({
              type: 'tool_result',
              tool_use_id: block.id,
              content: errorMessage,
              is_error: true
            });
            
            this.addTaskStep(task, iterations, `tool:${block.name}`, false, errorMessage);
          }
        }
      }

      if (!hasToolUse) {
        console.log('[Task Complete] No more tool use required');
        break;
      }

      messages.push({
        role: 'user',
        content: toolResults
      });
    }

    if (iterations >= this.config.maxIterations) {
      console.warn('[Max Iterations] Reached maximum iteration limit');
      finalResponse += '\n\n(Note: Task stopped due to reaching maximum iteration limit)';
    }

    return finalResponse || 'Task completed';
  }

  private async executeToolCall(toolName: string, input: any): Promise<any> {
    if (toolName === 'computer') {
      const action = input.action;
      
      if (action === 'screenshot') {
        const screenshotBase64 = await this.computerTools.takeScreenshot();
        return [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: 'image/png',
              data: screenshotBase64
            }
          }
        ];
      } else {
        const result = await this.computerTools.executeAction(input);
        return result;
      }
    } else if (toolName === 'bash') {
      return await this.executeBashCommand(input.command);
    } else if (toolName === 'str_replace_editor') {
      return await this.executeTextEditor(input);
    }
    
    throw new Error(`Unknown tool: ${toolName}`);
  }

  private async executeBashCommand(command: string): Promise<string> {
    try {
      const { exec } = require('child_process');
      const { promisify } = require('util');
      const execAsync = promisify(exec);
      
      const { stdout, stderr } = await execAsync(command, {
        timeout: 30000,
        maxBuffer: 1024 * 1024
      });
      
      return stdout || stderr || 'Command executed successfully';
    } catch (error) {
      throw new Error(`Bash command failed: ${error}`);
    }
  }

  private async executeTextEditor(input: any): Promise<string> {
    const fs = require('fs').promises;
    
    try {
      if (input.command === 'view') {
        const content = await fs.readFile(input.path, 'utf-8');
        return content;
      } else if (input.command === 'create') {
        await fs.writeFile(input.path, input.file_text || '');
        return `File created: ${input.path}`;
      } else if (input.command === 'str_replace') {
        let content = await fs.readFile(input.path, 'utf-8');
        content = content.replace(input.old_str, input.new_str);
        await fs.writeFile(input.path, content);
        return `File updated: ${input.path}`;
      } else if (input.command === 'insert') {
        let content = await fs.readFile(input.path, 'utf-8');
        const lines = content.split('\n');
        lines.splice(input.insert_line, 0, input.new_str);
        await fs.writeFile(input.path, lines.join('\n'));
        return `Content inserted at line ${input.insert_line}`;
      }
      
      throw new Error(`Unknown text editor command: ${input.command}`);
    } catch (error) {
      throw new Error(`Text editor operation failed: ${error}`);
    }
  }

  private getTools() {
    return [
      {
        type: 'computer_20250124',
        name: 'computer',
        display_width_px: this.config.displayWidth,
        display_height_px: this.config.displayHeight,
        display_number: this.config.displayNumber
      },
      {
        type: 'bash_20250124',
        name: 'bash'
      },
      {
        type: 'text_editor_20250124',
        name: 'str_replace_editor'
      }
    ];
  }

  private formatMessages(messages: Message[]): any[] {
    return messages.map(msg => ({
      role: msg.role,
      content: msg.content
    }));
  }

  private addTaskStep(task: Task, stepNumber: number, action: string, success: boolean, details?: string) {
    if (!task.steps) task.steps = [];
    
    task.steps.push({
      step: stepNumber,
      action,
      timestamp: new Date(),
      success,
      details
    });
  }

  private generateTaskId(): string {
    return `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
