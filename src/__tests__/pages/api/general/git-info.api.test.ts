import { expect, it, vi } from 'bun:test';
import fs from 'fs';

import * as guard from '@/middleware/apiGuard';

it('renders the development footer from a source archive without Git', async () => {
  const previous = process.env.NODE_ENV;
  const exists = vi.spyOn(fs, 'existsSync').mockReturnValue(false);
  const wrapper = vi
    .spyOn(guard, 'withApiGuard')
    .mockImplementation(() => (handler) => handler);
  try {
    const handler = require('@/pages/api/general/git-info').default;
    Object.assign(process.env, { NODE_ENV: 'development' });
    const json = vi.fn();
    const status = vi.fn(() => ({ json }));
    await handler({}, { status });
    expect(status).toHaveBeenCalledWith(200);
    expect(json).toHaveBeenCalledWith({
      latestCommit: 'archive',
      latestCommitMessage: '',
      pendingChanges: '',
    });
  } finally {
    wrapper.mockRestore();
    exists.mockRestore();
    Object.assign(process.env, { NODE_ENV: previous });
  }
});
