import { tools } from '@sweep/tools';
import { testTool } from '@sweep/processors/vitest';

export default tools({
  vitest: testTool({
    description: 'Run the trusted hosted Vitest tests for Zod.',
  }),
});
