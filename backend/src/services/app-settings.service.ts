import { AppSettingsService } from '@activitypods/agent';
import type { ServiceSchema } from 'moleculer';

const AppSettings: ServiceSchema = {
  name: 'app-settings',
  mixins: [AppSettingsService]
};

export default AppSettings;
