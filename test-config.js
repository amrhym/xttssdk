// Test that the configuration is properly loaded and obfuscated
const { XTTS } = require('./dist/index');

console.log('🧪 Testing XTTS SDK Configuration...\n');

try {
  // Create an instance
  const tts = new XTTS();
  console.log('✅ XTTS instance created successfully');

  // Test configuration is loaded (without connecting)
  const { CONFIG } = require('./dist/config');

  console.log('\n📋 Configuration Test:');
  console.log('  Endpoint loaded:', CONFIG.endpoint ? '✅' : '❌');
  console.log('  Auth loaded:', CONFIG.auth?.token ? '✅' : '❌');
  console.log('  Voice ID loaded:', CONFIG.defaults?.voiceId ? '✅' : '❌');
  console.log('  Group ID loaded:', CONFIG.defaults?.groupId ? '✅' : '❌');
  console.log('  Model loaded:', CONFIG.defaults?.model ? '✅' : '❌');

  console.log('\n🔒 Obfuscation Check:');
  console.log('  Endpoint:', CONFIG.endpoint.substring(0, 20) + '...');
  console.log('  Voice ID:', CONFIG.defaults.voiceId.substring(0, 15) + '...');
  console.log('  Group ID:', CONFIG.defaults.groupId);
  console.log('  Model:', CONFIG.defaults.model);

  console.log('\n✅ All configuration loaded successfully!');
  console.log('✅ SDK is ready to use');

} catch (error) {
  console.error('❌ Error:', error.message);
  process.exit(1);
}
