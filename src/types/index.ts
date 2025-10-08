export interface ComputerAction {
  action: 'screenshot' | 'left_click' | 'right_click' | 'middle_click' | 'double_click' | 'triple_click' | 
          'mouse_move' | 'left_click_drag' | 'type' | 'key' | 'hold_key' | 'scroll' | 'wait' |
          'left_mouse_down' | 'left_mouse_up';
  coordinate?: [number, number];
  coordinates?: [[number, number], [number, number]];
  text?: string;
  amount?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
}

export interface ComputerToolResult {
  type: 'tool_result';
  tool_use_id: string;
  content: string | { type: string; data: string } | Array<{ type: string; source?: { type: string; data: string; media_type: string } }>;
  is_error?: boolean;
}

export interface Task {
  id: string;
  description: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  result?: string;
  error?: string;
  steps?: TaskStep[];
}

export interface TaskStep {
  step: number;
  action: string;
  timestamp: Date;
  success: boolean;
  details?: string;
}

export interface ScheduledTask {
  id: string;
  task: Task;
  schedule: string;
  enabled: boolean;
  lastRun?: Date;
  nextRun?: Date;
}

export interface AgentConfig {
  model: string;
  maxTokens: number;
  displayWidth: number;
  displayHeight: number;
  displayNumber?: number;
  thinkingBudget?: number;
  maxIterations: number;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string | Array<{
    type: string;
    id?: string;
    name?: string;
    input?: any;
    text?: string;
    tool_use_id?: string;
    content?: any;
    source?: {
      type: string;
      media_type: string;
      data: string;
    };
  }>;
}
