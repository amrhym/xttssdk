// Secure configuration system
import { SecureConfig } from './crypto';
import { Protector } from './protector';

const _rawConfig = {
  endpoint: SecureConfig.getEndpoint(),
  auth: SecureConfig.getAuth(),
  defaults: {
    model: SecureConfig.getModel(),
    voiceId: SecureConfig.getVoiceId(),
    groupId: SecureConfig.getGroupId(),
    audioFormat: 'mp3',
    sampleRate: 0x7d00,
    bitrate: 0x1f400,
    channel: 0x1
  }
};

// Verify integrity and seal configuration
Protector.verify(_rawConfig);
export const CONFIG = Protector.seal(_rawConfig);

export interface VoiceSettings {
  voiceId?: string;
  speed?: number;
  vol?: number;
  pitch?: number;
  englishNormalization?: boolean;
}

export interface AudioSettings {
  sampleRate?: number;
  bitrate?: number;
  format?: 'mp3' | 'pcm' | 'wav';
  channel?: number;
}

export interface TTSOptions {
  model?: string;
  voiceSettings?: VoiceSettings;
  audioSettings?: AudioSettings;
}
