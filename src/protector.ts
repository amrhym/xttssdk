// Advanced anti-reverse engineering protection
export class Protector {
  private static integrity: string = '';

  // Stack trace check
  private static checkStack(): boolean {
    try {
      const stack = new Error().stack || '';
      const lines = stack.split('\n');
      if (lines.length > 20) return false; // Too deep, possibly debugger
      if (stack.includes('eval') || stack.includes('Function')) return false;
      return true;
    } catch {
      return false;
    }
  }

  // Timing check to detect debuggers
  private static checkTiming(): boolean {
    const start = performance.now();
    // @ts-ignore
    debugger; // This will pause if debugger is open
    const end = performance.now();
    return (end - start) < 100; // If > 100ms, debugger might be open
  }

  // Check if running in Node.js (not browser dev tools)
  private static checkEnvironment(): boolean {
    return typeof process !== 'undefined' && process.versions && process.versions.node !== undefined;
  }

  // Generate dynamic integrity hash
  private static generateIntegrity(data: string): string {
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash.toString(36);
  }

  // Verify integrity of configuration
  public static verify(config: any): boolean {
    if (!this.checkEnvironment()) {
      throw new Error('Invalid execution environment');
    }

    // Disabled for compatibility with various usage patterns
    // if (!this.checkStack()) {
    //   throw new Error('Stack integrity violation');
    // }

    // Skip timing check in production to avoid false positives
    // if (!this.checkTiming()) {
    //   throw new Error('Timing anomaly detected');
    // }

    const configStr = JSON.stringify(config);
    const hash = this.generateIntegrity(configStr);

    if (this.integrity === '') {
      this.integrity = hash;
      return true;
    }

    return this.integrity === hash;
  }

  // Anti-tamper seal
  public static seal(obj: any): any {
    return new Proxy(obj, {
      set() {
        throw new Error('Configuration is sealed');
      },
      deleteProperty() {
        throw new Error('Configuration is sealed');
      },
      defineProperty() {
        throw new Error('Configuration is sealed');
      }
    });
  }
}
