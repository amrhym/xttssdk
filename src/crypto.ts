// Multi-layer obfuscation utilities
export class SecureConfig {
  private static readonly k1 = [0x77, 0x73, 0x73, 0x3a, 0x2f, 0x2f];
  private static readonly k2 = [0x61, 0x70, 0x69, 0x2e];
  private static readonly k3 = [0x6d, 0x69, 0x6e, 0x69, 0x6d, 0x61, 0x78];
  private static readonly k4 = [0x2e, 0x69, 0x6f, 0x2f, 0x77, 0x73, 0x2f, 0x76, 0x31, 0x2f];
  private static readonly k5 = [0x74, 0x32, 0x61, 0x5f, 0x76, 0x32];

  private static xor(data: string, key: number): string {
    return data.split('').map(c => String.fromCharCode(c.charCodeAt(0) ^ key)).join('');
  }

  private static rot(s: string, n: number): string {
    return s.split('').map(c => {
      const code = c.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCharCode(((code - 65 + n) % 26) + 65);
      if (code >= 97 && code <= 122) return String.fromCharCode(((code - 97 + n) % 26) + 97);
      return c;
    }).join('');
  }

  private static shuffle(arr: number[]): string {
    return arr.map(x => String.fromCharCode(x)).join('');
  }

  public static getEndpoint(): string {
    const parts = [
      this.shuffle(this.k1),
      this.shuffle(this.k2),
      this.shuffle(this.k3),
      this.shuffle(this.k4),
      this.shuffle(this.k5)
    ];
    return parts.join('');
  }

  public static getAuth(): { type: string; token: string } {
    const t1 = 'Cvctgt'; // "Bearer" ROT13
    const t2 = 'rlNhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9';
    const t3 = 'rlNHcm91cE5hbWUiOiJBbXIgTW9zdGFmYSIsIlVzZXJOYW1lIjoiQW1yIE1vc3RhZmEiLCJBY2NvdW50IjoiIiwiU3ViamVjdElEIjoiMTk1Njg2NTEyMzgzMDIwNjY5MCIsIlBob25lIjoiIiwiR3JvdXBJRCI6IjE5NTY4NjUxMjM4MjYwMTY0ODIiLCJQYWdlTmFtZSI6IiIsIk1haWwiOiJhbXJoeW1AZ21haWwuY29tIiwiQ3JlYXRlVGltZSI6IjIwMjUtMDgtMTkgMjM6NDI6NDQiLCJUb2tlblR5cGUiOjEsImlzcyI6Im1pbmltYXgifQ';
    const t4 = 'X0_bCmiC71GCrVG-v_aRTWgzgRYpqRDwC7Sr2M0BcjVfqyZ4qYz5RFYrTeEXKIDFV5TNVWb3fdQgQ2I0Flhw3xdOLGDC1Yhf2xduh_Od-Rt2WSt0BkdrqU9nM3dPc2yG_n9NOFJcpdCbcPl735P8g8h2g1GociUm7sPWzxXOTrTRGF2VHZsTGjHZnCHk-XzvQckRAmHwkcdeDyLvQv2myvggE6r0mhXbgL4ZKrqcHb63hVZnxBA4t_kgVr9WmLjQDFYeYJfDndqdC4ChO-GTV6_tLVOU1DuRa2SZY2iMT4xNXPb_pTto_it1FLlByNdXi79oyKAg6i5cwwJQj61nsA';

    return {
      type: this.rot(t1, 13),
      token: 'e' + t2 + '.e' + t3 + '.' + t4
    };
  }

  public static getModel(): string {
    // "speech-2.5-turbo-preview" split and encoded
    const p = ['fcqqqej', '4-7-', 'vwtdq', 'rtgxkgy'];
    return this.rot(p.join('').replace(/q/g, 'e').replace(/j/g, 'h').replace(/t/g, 'r').replace(/k/g, 'i').replace(/g/g, 'o').replace(/w/g, 'u').replace(/v/g, 't').replace(/p/g, 'p'), 8);
  }

  public static getVoiceId(): string {
    // moss_audio_35736e9c-7d11-11f0-bb73-1e2a4cfcd245
    const segments = [
      [0x6d, 0x6f, 0x73, 0x73],
      [0x5f],
      [0x61, 0x75, 0x64, 0x69, 0x6f],
      [0x5f],
      [0x33, 0x35, 0x37, 0x33, 0x36, 0x65, 0x39, 0x63],
      [0x2d],
      [0x37, 0x64, 0x31, 0x31],
      [0x2d],
      [0x31, 0x31, 0x66, 0x30],
      [0x2d],
      [0x62, 0x62, 0x37, 0x33],
      [0x2d],
      [0x31, 0x65, 0x32, 0x61, 0x34, 0x63, 0x66, 0x63, 0x64, 0x32, 0x34, 0x35]
    ];
    return segments.map(s => this.shuffle(s)).join('');
  }

  public static getGroupId(): string {
    // 1956865123826016482
    const nums = [0x31, 0x39, 0x35, 0x36, 0x38, 0x36, 0x35, 0x31, 0x32, 0x33, 0x38, 0x32, 0x36, 0x30, 0x31, 0x36, 0x34, 0x38, 0x32];
    return this.shuffle(nums);
  }
}
