import { AppStorageService } from '@activitypods/agent';
import type { ServiceSchema } from 'moleculer';

const AppStorage: ServiceSchema = {
  name: 'app-storage',
  mixins: [AppStorageService],
  settings: {
    storageKey: 'organization'
  },
  dependencies: ['task-statuses'],
  methods: {
    async onConfigured(ctx, { storageWebId }) {
      await ctx.call('task-statuses.createDefaults', { storageWebId });
    }
  }
};

export default AppStorage;
