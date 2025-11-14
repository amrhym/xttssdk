const { XTTS } = require('../dist/index');

async function main() {
  // Create instance with default settings
  const tts = new XTTS();

  try {
    console.log('Initializing TTS...');
    await tts.initialize();
    console.log('TTS initialized successfully');

    const text = "Hello! This is a test of the advanced text to speech system. The quality is amazing!";

    // Example 1: Synthesize to file
    console.log('\nExample 1: Synthesizing to file...');
    await tts.synthesizeToFile(text, 'output.mp3');
    console.log('Audio saved to output.mp3');

    // Example 2: Stream synthesis with callbacks
    console.log('\nExample 2: Streaming synthesis...');
    let chunkCount = 0;
    await tts.synthesizeToStream(text, (chunk) => {
      chunkCount++;
      console.log(`Received chunk #${chunkCount} (${chunk.length} bytes)`);
    });
    console.log('Streaming complete');

    // Example 3: Synthesize and play (requires ffplay)
    // Uncomment if you have ffplay installed
    /*
    console.log('\nExample 3: Playing audio...');
    await tts.synthesizeAndPlay(text);
    console.log('Playback complete');
    */

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await tts.close();
    console.log('\nTTS closed');
  }
}

main();
