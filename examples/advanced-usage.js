const { XTTS } = require('../dist/index');

async function advancedExample() {
  // Create instance with custom settings
  const tts = new XTTS({
    voiceSettings: {
      speed: 1.1,
      vol: 1.0,
      pitch: 0,
      englishNormalization: true
    },
    audioSettings: {
      sampleRate: 32000,
      bitrate: 128000,
      format: 'mp3',
      channel: 1
    }
  });

  // Set up event listeners
  tts.on('connected', () => {
    console.log('✓ Connected to TTS service');
  });

  tts.on('taskStarted', () => {
    console.log('✓ Task started');
  });

  tts.on('audioChunk', (chunk) => {
    console.log(`  Received audio chunk: ${chunk.length} bytes`);
  });

  tts.on('complete', (audio) => {
    console.log(`✓ Complete! Total audio size: ${audio.length} bytes`);
  });

  tts.on('error', (error) => {
    console.error('✗ Error:', error.message);
  });

  try {
    console.log('Initializing with custom settings...\n');
    await tts.initialize();

    const texts = [
      "This is the first sentence.",
      "Here comes the second one with different content.",
      "And finally, the third sentence to demonstrate multiple synthesis."
    ];

    for (let i = 0; i < texts.length; i++) {
      console.log(`\nSynthesizing text ${i + 1}/${texts.length}...`);
      await tts.synthesizeToFile(texts[i], `output_${i + 1}.mp3`);
      console.log(`✓ Saved to output_${i + 1}.mp3`);
    }

  } catch (error) {
    console.error('Fatal error:', error.message);
  } finally {
    await tts.close();
    console.log('\n✓ Session closed');
  }
}

advancedExample();
