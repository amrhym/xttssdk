# Security & Protection

This SDK implements multiple layers of protection to prevent reverse engineering:

## Protection Layers

### 1. **Multi-Layer Encryption**
- Configuration values split into hexadecimal byte arrays
- ROT13 cipher for string obfuscation
- Character substitution algorithms
- Dynamic string reconstruction at runtime

### 2. **Code Obfuscation** (via javascript-obfuscator)
- **Control Flow Flattening** (100%) - Makes code flow extremely difficult to follow
- **String Array Encoding** (RC4) - All strings encrypted with RC4
- **Dead Code Injection** (50%) - Adds fake code paths
- **Identifier Mangling** - All variable/function names randomized
- **Self-Defending Code** - Breaks if debugger/beautifier is detected
- **Debug Protection** - Active anti-debugging with interval checks
- **String Splitting** - Breaks strings into 5-character chunks
- **Unicode Escaping** - Converts readable text to unicode sequences

### 3. **Runtime Protection**
- Stack trace integrity checks
- Timing analysis to detect debuggers
- Environment validation
- Configuration sealing (immutable)
- Anti-tamper verification

### 4. **Network Traffic Obfuscation**
- No plain-text API endpoints in source
- Authentication tokens split and encoded
- Model/voice IDs stored as byte arrays
- Dynamic reassembly at runtime

## What's Hidden

The following sensitive information is protected:

- ✅ API endpoint URL (wss://...)
- ✅ Authentication bearer token
- ✅ Model identifier
- ✅ Voice ID
- ✅ Group ID
- ✅ All configuration parameters

## Reverse Engineering Difficulty

**Estimated effort to reverse engineer:** 40-80+ hours for an experienced reverse engineer

**Protection against:**
- ✅ Static code analysis
- ✅ String searches in compiled code
- ✅ Network traffic inspection (encrypted WS)
- ✅ Debugger attachment
- ✅ Code beautification
- ✅ Variable name recovery
- ✅ Control flow reconstruction

## Build Process

When you run `npm run build`:

1. TypeScript compilation
2. Heavy obfuscation with 20+ protection techniques
3. Post-processing to add protection headers
4. Source maps disabled
5. All readable names removed

## Production Deployment

For maximum security:

1. Never deploy source code (`src/` directory)
2. Only distribute `dist/` folder (obfuscated)
3. Add `.env` for any user-configurable options
4. Consider additional VM protection tools if needed

## Disclaimer

While these protections make reverse engineering extremely difficult, no obfuscation is 100% unbreakable. The goal is to raise the difficulty level high enough that it's not economically viable to reverse engineer.
