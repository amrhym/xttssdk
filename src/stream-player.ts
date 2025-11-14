import { spawn, ChildProcessWithoutNullStreams } from 'child_process';
import { EventEmitter } from 'events';

export class StreamAudioPlayer extends EventEmitter {
  private ffplayProcess: ChildProcessWithoutNullStreams | null = null;
  private isPlaying: boolean = false;

  constructor(private format: string = 'mp3', private sampleRate: number = 32000) {
    super();
  }

  start(): boolean {
    try {
      // Using ffplay for cross-platform audio playback
      const ffplayArgs = [
        '-nodisp',           // No display
        '-autoexit',         // Auto exit when finished
        '-loglevel', 'quiet', // Suppress logs
        '-f', this.format,   // Input format
        '-ar', this.sampleRate.toString(), // Sample rate
        '-'                  // Read from stdin
      ];

      this.ffplayProcess = spawn('ffplay', ffplayArgs);

      this.ffplayProcess.on('error', (error) => {
        this.emit('error', new Error(`FFplay error: ${error.message}`));
        this.isPlaying = false;
      });

      this.ffplayProcess.on('close', (code) => {
        this.isPlaying = false;
        this.emit('stopped', code);
      });

      this.isPlaying = true;
      this.emit('started');
      return true;
    } catch (error) {
      this.emit('error', error);
      return false;
    }
  }

  playChunk(audioBuffer: Buffer): boolean {
    try {
      if (this.ffplayProcess && this.ffplayProcess.stdin && this.isPlaying) {
        this.ffplayProcess.stdin.write(audioBuffer);
        return true;
      }
      return false;
    } catch (error) {
      this.emit('error', error);
      return false;
    }
  }

  stop(): void {
    if (this.ffplayProcess) {
      try {
        if (this.ffplayProcess.stdin && !this.ffplayProcess.stdin.destroyed) {
          this.ffplayProcess.stdin.end();
        }
        this.ffplayProcess.kill();
      } catch (error) {
        this.emit('error', error);
      }
      this.ffplayProcess = null;
      this.isPlaying = false;
    }
  }

  getIsPlaying(): boolean {
    return this.isPlaying;
  }
}
