export { XTTSClient } from './client';
export { StreamAudioPlayer } from './stream-player';
export { TTSOptions, VoiceSettings, AudioSettings } from './config';

import { XTTSClient } from './client';
import { StreamAudioPlayer } from './stream-player';
import { TTSOptions } from './config';
import { promises as fs } from 'fs';

export class XTTS {
  private client: XTTSClient;
  private player: StreamAudioPlayer | null = null;

  constructor(options: TTSOptions = {}) {
    this.client = new XTTSClient(options);
  }

  async initialize(): Promise<void> {
    await this.client.connect();
    await this.client.startTask();
  }

  async synthesizeToFile(text: string, outputPath: string): Promise<void> {
    const audioBuffer = await this.client.synthesize(text);
    await fs.writeFile(outputPath, audioBuffer);
  }

  async synthesizeToStream(text: string, onChunk?: (chunk: Buffer) => void): Promise<Buffer> {
    if (onChunk) {
      this.client.on('audioChunk', onChunk);
    }

    const audioBuffer = await this.client.synthesize(text);

    if (onChunk) {
      this.client.removeListener('audioChunk', onChunk);
    }

    return audioBuffer;
  }

  async synthesizeAndPlay(text: string, format: string = 'mp3', sampleRate: number = 32000): Promise<void> {
    this.player = new StreamAudioPlayer(format, sampleRate);

    return new Promise((resolve, reject) => {
      this.player!.start();

      this.client.on('audioChunk', (chunk: Buffer) => {
        this.player!.playChunk(chunk);
      });

      this.client.on('complete', () => {
        setTimeout(() => {
          this.player!.stop();
          resolve();
        }, 2000);
      });

      this.client.on('error', (error: Error) => {
        this.player!.stop();
        reject(error);
      });

      this.client.synthesize(text).catch(reject);
    });
  }

  async close(): Promise<void> {
    if (this.player) {
      this.player.stop();
      this.player = null;
    }
    await this.client.close();
  }

  on(event: string, listener: (...args: any[]) => void): this {
    this.client.on(event, listener);
    return this;
  }

  once(event: string, listener: (...args: any[]) => void): this {
    this.client.once(event, listener);
    return this;
  }

  removeListener(event: string, listener: (...args: any[]) => void): this {
    this.client.removeListener(event, listener);
    return this;
  }
}

export default XTTS;
