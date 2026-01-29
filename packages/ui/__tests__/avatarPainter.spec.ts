import { describe, it, expect, beforeAll } from 'vitest';
import { drawAvatar, exportAvatar, defaultAvatarConfig } from '../src/components/avatar/useAvatarPainter';
import type { AvatarConfig } from '../src/types/avatar';

class MockCtx {
  canvas: any;
  fillStyle = '';
  strokeStyle = '';
  lineWidth = 1;
  shadowColor = '';
  shadowBlur = 0;
  font = '';
  textAlign = 'center';
  textBaseline = 'middle';
  log: string[] = [];
  constructor(canvas: any) { this.canvas = canvas; }
  save() {}
  restore() {}
  clearRect() {}
  fillRect() {}
  beginPath() {}
  arc() {}
  bezierCurveTo() {}
  moveTo() {}
  lineTo() {}
  closePath() {}
  clip() {}
  createLinearGradient() { return { addColorStop: () => {} }; }
  fill() {}
  stroke() {}
  fillText() {}
}

class MockCanvas {
  width: number;
  height: number;
  ctx: MockCtx;
  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.ctx = new MockCtx(this);
  }
  getContext(type: string) {
    if (type === '2d') return this.ctx;
    return null;
  }
  toDataURL() {
    return data:image/png;base64,mock-x;
  }
}

beforeAll(() => {
  // @ts-expect-error provide mock
  globalThis.OffscreenCanvas = MockCanvas as any;
});

describe('avatar painter', () => {
  it('exports with requested size', () => {
    const url = exportAvatar(defaultAvatarConfig, 128);
    expect(url).toContain('128x128');
  });

  it('draws without throwing on various configs', () => {
    const cfgs: AvatarConfig[] = [
      { ...defaultAvatarConfig, shape: 'hexagon', sticker: 'star', size: 192, background: '#00000000' },
      { ...defaultAvatarConfig, shape: 'squircle', sticker: 'frog', text: 'Z', size: 256 },
    ];
    cfgs.forEach((cfg) => {
      const canvas = new MockCanvas(cfg.size, cfg.size);
      const ctx = canvas.getContext('2d') as any;
      expect(() => drawAvatar(cfg, ctx)).not.toThrow();
    });
  });

  it('handles random-like input without crashing', () => {
    const cfg: AvatarConfig = {
      ...defaultAvatarConfig,
      background: 'hsl(120 60% 50%)',
      primary: '#123456',
      secondary: '#abcdef',
      size: 200,
      text: 'X',
    };
    const url = exportAvatar(cfg, 200);
    expect(url.startsWith('data:image/png')).toBe(true);
  });
});
