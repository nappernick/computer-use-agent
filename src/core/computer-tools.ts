import screenshot from 'screenshot-desktop';
import { exec } from 'child_process';
import { promisify } from 'util';
import { ComputerAction } from '../types';
import sharp from 'sharp';

const execAsync = promisify(exec);

export class ComputerTools {
  private displayWidth: number;
  private displayHeight: number;
  private displayNumber: number;

  constructor(displayWidth: number = 1024, displayHeight: number = 768, displayNumber: number = 1) {
    this.displayWidth = displayWidth;
    this.displayHeight = displayHeight;
    this.displayNumber = displayNumber;
  }

  async takeScreenshot(): Promise<string> {
    try {
      const img = await screenshot({ format: 'png' });
      const resized = await sharp(img)
        .resize(this.displayWidth, this.displayHeight, {
          fit: 'inside',
          withoutEnlargement: true
        })
        .png()
        .toBuffer();
      
      return resized.toString('base64');
    } catch (error) {
      throw new Error(`Screenshot failed: ${error}`);
    }
  }

  async executeAction(action: ComputerAction): Promise<string> {
    try {
      switch (action.action) {
        case 'screenshot':
          return await this.takeScreenshot();
        
        case 'left_click':
          if (!action.coordinate) throw new Error('Coordinate required for left_click');
          await this.click(action.coordinate[0], action.coordinate[1], 1);
          return 'Left click executed';
        
        case 'right_click':
          if (!action.coordinate) throw new Error('Coordinate required for right_click');
          await this.click(action.coordinate[0], action.coordinate[1], 3);
          return 'Right click executed';
        
        case 'middle_click':
          if (!action.coordinate) throw new Error('Coordinate required for middle_click');
          await this.click(action.coordinate[0], action.coordinate[1], 2);
          return 'Middle click executed';
        
        case 'double_click':
          if (!action.coordinate) throw new Error('Coordinate required for double_click');
          await this.click(action.coordinate[0], action.coordinate[1], 1);
          await new Promise(resolve => setTimeout(resolve, 100));
          await this.click(action.coordinate[0], action.coordinate[1], 1);
          return 'Double click executed';
        
        case 'triple_click':
          if (!action.coordinate) throw new Error('Coordinate required for triple_click');
          for (let i = 0; i < 3; i++) {
            await this.click(action.coordinate[0], action.coordinate[1], 1);
            if (i < 2) await new Promise(resolve => setTimeout(resolve, 100));
          }
          return 'Triple click executed';
        
        case 'mouse_move':
          if (!action.coordinate) throw new Error('Coordinate required for mouse_move');
          await this.moveMouse(action.coordinate[0], action.coordinate[1]);
          return 'Mouse moved';
        
        case 'left_click_drag':
          if (!action.coordinates) throw new Error('Coordinates required for left_click_drag');
          await this.drag(action.coordinates[0][0], action.coordinates[0][1], 
                         action.coordinates[1][0], action.coordinates[1][1]);
          return 'Drag executed';
        
        case 'type':
          if (!action.text) throw new Error('Text required for type action');
          await this.typeText(action.text);
          return `Typed: ${action.text}`;
        
        case 'key':
          if (!action.text) throw new Error('Key required for key action');
          await this.pressKey(action.text);
          return `Key pressed: ${action.text}`;
        
        case 'hold_key':
          if (!action.text) throw new Error('Key required for hold_key action');
          return `Hold key not fully implemented: ${action.text}`;
        
        case 'scroll':
          await this.scroll(action.direction || 'down', action.amount || 3);
          return `Scrolled ${action.direction} by ${action.amount}`;
        
        case 'wait':
          const waitTime = action.amount || 1000;
          await new Promise(resolve => setTimeout(resolve, waitTime));
          return `Waited ${waitTime}ms`;
        
        case 'left_mouse_down':
          if (!action.coordinate) throw new Error('Coordinate required for left_mouse_down');
          return 'Mouse down not fully implemented';
        
        case 'left_mouse_up':
          if (!action.coordinate) throw new Error('Coordinate required for left_mouse_up');
          return 'Mouse up not fully implemented';
        
        default:
          throw new Error(`Unknown action: ${(action as any).action}`);
      }
    } catch (error) {
      throw new Error(`Action execution failed: ${error}`);
    }
  }

  private async click(x: number, y: number, button: number = 1): Promise<void> {
    try {
      await execAsync(`xdotool mousemove ${x} ${y} click ${button}`);
    } catch (error) {
      console.warn(`xdotool not available, click simulated at (${x}, ${y})`);
    }
  }

  private async moveMouse(x: number, y: number): Promise<void> {
    try {
      await execAsync(`xdotool mousemove ${x} ${y}`);
    } catch (error) {
      console.warn(`xdotool not available, mouse move simulated to (${x}, ${y})`);
    }
  }

  private async drag(x1: number, y1: number, x2: number, y2: number): Promise<void> {
    try {
      await execAsync(`xdotool mousemove ${x1} ${y1} mousedown 1 mousemove ${x2} ${y2} mouseup 1`);
    } catch (error) {
      console.warn(`xdotool not available, drag simulated from (${x1}, ${y1}) to (${x2}, ${y2})`);
    }
  }

  private async typeText(text: string): Promise<void> {
    try {
      const escapedText = text.replace(/'/g, "'\\''");
      await execAsync(`xdotool type '${escapedText}'`);
    } catch (error) {
      console.warn(`xdotool not available, text typing simulated: ${text}`);
    }
  }

  private async pressKey(key: string): Promise<void> {
    try {
      const formattedKey = key.replace('+', ' ');
      await execAsync(`xdotool key ${formattedKey}`);
    } catch (error) {
      console.warn(`xdotool not available, key press simulated: ${key}`);
    }
  }

  private async scroll(direction: string, amount: number): Promise<void> {
    try {
      const button = direction === 'up' ? 4 : direction === 'down' ? 5 : 
                     direction === 'left' ? 6 : 7;
      for (let i = 0; i < amount; i++) {
        await execAsync(`xdotool click ${button}`);
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    } catch (error) {
      console.warn(`xdotool not available, scroll simulated: ${direction} by ${amount}`);
    }
  }
}
