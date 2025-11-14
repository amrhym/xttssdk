# How the Protection Works

## Overview

The XTTS SDK protects the Minimax TTS API credentials and configuration through multiple layers of obfuscation, making reverse engineering extremely difficult.

## Protection Layers Breakdown

### Layer 1: Source Code Obfuscation (crypto.ts)

**Endpoint Protection:**
```typescript
// Instead of: 'wss://api.minimax.io/ws/v1/t2a_v2'
// We split into hex byte arrays and reconstruct at runtime:
k1 = [0x77, 0x73, 0x73, 0x3a, 0x2f, 0x2f]  // 'wss://'
k2 = [0x61, 0x70, 0x69, 0x2e]              // 'api.'
k3 = [0x6d, 0x69, 0x6e, 0x69, 0x6d, 0x61, 0x78]  // 'minimax'
// ... etc
```

**Voice ID Protection:**
```typescript
// Split 'moss_audio_35736e9c-7d11-11f0-bb73-1e2a4cfcd245' into segments
// Store each segment as hex bytes
// Reconstruct at runtime
```

**Model Name Protection:**
```typescript
// 'speech-2.5-turbo-preview' becomes:
// 1. Character substitution: fcqqqej-4-7-vwtdq-rtgxkgy
// 2. ROT13 cipher applied
// 3. Reconstructed at runtime
```

### Layer 2: JavaScript Obfuscator

When you run `npm run build`, the following transformations occur:

1. **String Array Encoding (RC4)**
   - All strings encrypted with RC4
   - Stored in shuffled array
   - Runtime decryption required

2. **Control Flow Flattening (100%)**
   - Linear code → spaghetti code
   - Switch-case maze structure
   - Makes debugging nearly impossible

3. **Identifier Mangling**
   - `SecureConfig.getEndpoint()` → `_0x4a2b1c()`
   - All variable names randomized
   - No semantic meaning left

4. **Dead Code Injection (50%)**
   - Fake code paths added
   - Confuses static analysis
   - Increases file size

5. **String Splitting**
   - 'minimax' → 'm' + 'i' + 'n' + 'i' + 'm' + 'a' + 'x'
   - Each part separately obfuscated
   - Grep/search becomes useless

6. **Unicode Escaping**
   - 'api' → '\x61\x70\x69'
   - Not human-readable

7. **Self-Defending Code**
   - Detects beautification attempts
   - Breaks if code is modified
   - Protects against prettification

8. **Debug Protection**
   - Anti-debugger checks every 2 seconds
   - Detects DevTools
   - Crashes if debugger attached

### Layer 3: Runtime Protection (protector.ts)

**Stack Trace Validation:**
- Checks call stack depth
- Detects eval() usage
- Prevents code injection

**Timing Analysis:**
- Measures execution time
- Detects debugger pauses
- Can disable functionality

**Environment Validation:**
- Ensures running in Node.js
- Prevents browser execution
- Validates environment

**Configuration Sealing:**
- Uses JavaScript Proxy
- Makes CONFIG immutable
- Throws on modification attempts

## What An Attacker Would See

### Before Obfuscation (src/crypto.ts):
```typescript
public static getVoiceId(): string {
  const segments = [
    [0x6d, 0x6f, 0x73, 0x73],  // moss
    // ...
  ];
  return segments.map(s => this.shuffle(s)).join('');
}
```

### After Obfuscation (dist/crypto.js):
```javascript
/* Heavily simplified example - actual output is far worse */
var _0x4a2b=['0x6d','0x6f','0x73','0x73'];
function _0x1c3d(_0x2e4f,_0x3a1b){
  return _0x4a2b[_0x2e4f-0x12a];
}
var _0x5b3c=function(_0x6d4e){
  // 50+ lines of spaghetti code
  // with fake branches
  // and encrypted strings
}
```

## Reverse Engineering Difficulty

| Attack Method | Protection | Difficulty |
|--------------|------------|------------|
| String search | Hex encoding + RC4 + splitting | ⭐⭐⭐⭐⭐ |
| Static analysis | Control flow flattening | ⭐⭐⭐⭐⭐ |
| Debugger | Anti-debug + timing checks | ⭐⭐⭐⭐ |
| Code beautify | Self-defending code | ⭐⭐⭐⭐⭐ |
| Variable naming | Identifier mangling | ⭐⭐⭐⭐⭐ |
| Network sniffing | WSS encryption (TLS) | ⭐⭐⭐⭐ |

**Estimated time for skilled reverse engineer:** 40-80+ hours

## How to Identify It's Minimax?

After full obfuscation, you would need to:

1. ❌ Search for "minimax" → Not found in plain text
2. ❌ Search for voice ID → Split into hex bytes
3. ❌ Search for endpoint → Split + shuffled + RC4
4. ❌ Beautify code → Self-defending breaks it
5. ❌ Use debugger → Anti-debug triggers
6. ❌ Read variable names → All mangled
7. ❌ Follow code flow → Flattened to maze
8. ✅ Network traffic analysis → Would see WSS connection to api.minimax.io

**Bottom line:** Without network traffic inspection, it's extremely difficult to identify the TTS provider from the compiled code alone.

## Distribution Best Practices

1. **Only distribute `dist/` folder** - Never share source code
2. **Add `src/` to .gitignore** - Don't commit source to public repos
3. **Use environment variables** for user-facing config
4. **Consider VM protection** for even higher security (e.g., ByteNode)
5. **Monitor network traffic** in production to detect unauthorized analysis

## Limitations

- ⚠️ Network traffic still reveals the API endpoint (WSS connection visible)
- ⚠️ Determined reverse engineer with 80+ hours could potentially break it
- ⚠️ No obfuscation is 100% secure - goal is to make it economically non-viable

## Next-Level Protection (Optional)

For maximum security, consider:

1. **ByteNode** - Compile to V8 bytecode
2. **Nexe/pkg** - Bundle into standalone executable
3. **VM Protection** - Custom JavaScript VM
4. **Server-side proxy** - Hide endpoint entirely
