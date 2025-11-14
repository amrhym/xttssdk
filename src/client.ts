import WebSocket from 'ws';
import { EventEmitter } from 'events';
import { CONFIG, TTSOptions, VoiceSettings, AudioSettings } from './config';

export interface TTSEvent {
  chunk?: Buffer;
  text?: string;
  error?: Error;
  final?: boolean;
}

export class XTTSClient extends EventEmitter {
  private ws: WebSocket | null = null;
  private connected: boolean = false;
  private audioChunks: Buffer[] = [];

  constructor(private options: TTSOptions = {}) {
    super();
  }

  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      const headers: Record<string, string> = {
        'Authorization': `${CONFIG.auth.type} ${CONFIG.auth.token}`
      };

      this.ws = new WebSocket(CONFIG.endpoint, {
        headers,
        rejectUnauthorized: false
      });

      this.ws.on('open', () => {
        this.emit('debug', 'WebSocket connection opened');
      });

      this.ws.on('message', async (data: WebSocket.Data) => {
        try {
          const message = JSON.parse(data.toString());
          await this.handleMessage(message, resolve, reject);
        } catch (error) {
          this.emit('error', error);
        }
      });

      this.ws.on('error', (error) => {
        this.emit('error', error);
        reject(error);
      });

      this.ws.on('close', () => {
        this.connected = false;
        this.emit('disconnected');
      });
    });
  }

  private async handleMessage(message: any, resolve?: Function, reject?: Function): Promise<void> {
    switch (message.event) {
      case 'connected_success':
        this.connected = true;
        this.emit('connected');
        if (resolve) resolve();
        break;

      case 'task_started':
        this.emit('taskStarted');
        break;

      case 'error':
        const error = new Error(message.message || 'Unknown error');
        this.emit('error', error);
        if (reject) reject(error);
        break;

      default:
        if (message.data && message.data.audio) {
          const audioBuffer = Buffer.from(message.data.audio, 'hex');
          this.audioChunks.push(audioBuffer);
          this.emit('audioChunk', audioBuffer);
        }

        if (message.is_final) {
          const completeAudio = Buffer.concat(this.audioChunks);
          this.emit('complete', completeAudio);
          this.audioChunks = [];
        }
        break;
    }
  }

  async startTask(): Promise<void> {
    if (!this.connected || !this.ws) {
      throw new Error('Not connected');
    }

    const voiceSettings: VoiceSettings = {
      voiceId: this.options.voiceSettings?.voiceId || CONFIG.defaults.voiceId,
      speed: this.options.voiceSettings?.speed || 1,
      vol: this.options.voiceSettings?.vol || 1,
      pitch: this.options.voiceSettings?.pitch || 0,
      englishNormalization: this.options.voiceSettings?.englishNormalization || false
    };

    const audioSettings: AudioSettings = {
      sampleRate: this.options.audioSettings?.sampleRate || CONFIG.defaults.sampleRate,
      bitrate: this.options.audioSettings?.bitrate || CONFIG.defaults.bitrate,
      format: this.options.audioSettings?.format || CONFIG.defaults.audioFormat,
      channel: this.options.audioSettings?.channel || CONFIG.defaults.channel
    };

    const startMessage = {
      event: 'task_start',
      model: this.options.model || CONFIG.defaults.model,
      voice_setting: {
        voice_id: voiceSettings.voiceId,
        speed: voiceSettings.speed,
        vol: voiceSettings.vol,
        pitch: voiceSettings.pitch,
        english_normalization: voiceSettings.englishNormalization
      },
      audio_setting: {
        sample_rate: audioSettings.sampleRate,
        bitrate: audioSettings.bitrate,
        format: audioSettings.format,
        channel: audioSettings.channel
      }
    };

    return new Promise((resolve, reject) => {
      const messageHandler = (data: WebSocket.Data) => {
        try {
          const message = JSON.parse(data.toString());
          if (message.event === 'task_started') {
            this.ws?.removeListener('message', messageHandler);
            resolve();
          } else if (message.event === 'error') {
            this.ws?.removeListener('message', messageHandler);
            reject(new Error(message.message));
          }
        } catch (error) {
          reject(error);
        }
      };

      this.ws?.on('message', messageHandler);
      this.ws?.send(JSON.stringify(startMessage));
    });
  }

  async synthesize(text: string): Promise<Buffer> {
    if (!this.connected || !this.ws) {
      throw new Error('Not connected');
    }

    this.audioChunks = [];

    const continueMessage = {
      event: 'task_continue',
      text: text
    };

    this.ws.send(JSON.stringify(continueMessage));

    return new Promise((resolve, reject) => {
      const completeHandler = (audio: Buffer) => {
        this.removeListener('complete', completeHandler);
        this.removeListener('error', errorHandler);
        resolve(audio);
      };

      const errorHandler = (error: Error) => {
        this.removeListener('complete', completeHandler);
        this.removeListener('error', errorHandler);
        reject(error);
      };

      this.once('complete', completeHandler);
      this.once('error', errorHandler);
    });
  }

  async close(): Promise<void> {
    if (this.ws) {
      const finishMessage = { event: 'task_finish' };
      this.ws.send(JSON.stringify(finishMessage));

      return new Promise((resolve) => {
        setTimeout(() => {
          this.ws?.close();
          this.ws = null;
          this.connected = false;
          resolve();
        }, 100);
      });
    }
  }

  isConnected(): boolean {
    return this.connected;
  }

  getCollectedAudio(): Buffer {
    return Buffer.concat(this.audioChunks);
  }
}
