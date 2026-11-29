import { describe, expect, it } from 'vitest';
import { createBuildRevision } from '../../scripts/build-revision.js';

const bytes = (text: string) => new TextEncoder().encode(text);

describe('Portable release revisions', () => {
  it('hashes equivalent Windows and Linux trees identically, regardless of enumeration order', () => {
    const linux = [{ path: 'images/a.webp', content: bytes('photo') }, { path: 'audio/b.wav', content: bytes('audio') }];
    const windows = linux.toReversed().map((file) => ({ ...file, path: file.path.replaceAll('/', '\\') }));
    expect(createBuildRevision('worker', windows, [bytes('html')]))
      .toBe(createBuildRevision('worker', linux, [bytes('html')]));
  });

  it('changes when a public file, filename, built asset or worker changes', () => {
    const base = [{ path: 'image.webp', content: bytes('photo') }];
    const revision = createBuildRevision('worker', base, [bytes('html')]);
    expect(createBuildRevision('worker', [{ ...base[0], content: bytes('updated') }], [bytes('html')])).not.toBe(revision);
    expect(createBuildRevision('worker', [{ ...base[0], path: 'new.webp' }], [bytes('html')])).not.toBe(revision);
    expect(createBuildRevision('worker', base, [bytes('changed')])).not.toBe(revision);
    expect(createBuildRevision('changed worker', base, [bytes('html')])).not.toBe(revision);
  });
});
