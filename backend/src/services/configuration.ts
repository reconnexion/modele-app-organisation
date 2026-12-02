import { watch } from 'node:fs';
import { readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Errors, type ServiceSchema } from 'moleculer';
import StorageMixin, { arrayOf } from '../mixins/storage.ts';

// Name, description and icon of the app, which override those of the manifest
export interface AppInfo {
  name?: string;
  description?: string;
  thumbnail?: string;
}

export interface AppConfig extends AppInfo {
  podProviderUrl: string;
  // Only members see the app, the others are asked to log in or join the group
  requireLogin?: boolean;
  storageWebId: string;
  storageUri?: string;
  configuredAt: string;
}

// The data space chosen during the configuration, before the app is registered on it
interface PendingStorage extends AppInfo {
  storageWebId: string;
  storageUri: string;
  requireLogin?: boolean;
}

const getName = (actor: any): string | undefined =>
  [actor['foaf:name'], actor.name, actor['as:name'], actor.preferredUsername].flat().find(n => typeof n === 'string');

const getIcon = (actor: any): string | undefined =>
  [actor.icon, actor['as:icon'], actor.image, actor['as:image']]
    .flat()
    .map(image => (typeof image === 'string' ? image : (image?.url ?? image?.['as:url'])))
    .find(url => typeof url === 'string' && URL.canParse(url));

const cleanText = (value: unknown) => (typeof value === 'string' && value.trim()) || undefined;

const CIRCLE_SHAPE_TREE = 'https://shapes.activitypods.org/shapetrees/hc/Circle';
const ADMIN_RIGHTS = ['interop:ManageRoles', 'http://www.w3.org/ns/solid/interop#ManageRoles'];
const PUBLIC_DATA_CACHE = 60_000;

const ConfigurationService: ServiceSchema = {
  name: 'configuration',
  mixins: [StorageMixin],
  settings: {
    dataDir: null
  },
  async started() {
    const { dataDir } = this.settings;
    this.configPath = path.join(dataDir, 'config.json');
    this.pendingPath = path.join(dataDir, 'pending-storage.json');
    await this.load();

    // Files edited or deleted by hand are taken into account without restarting
    let timeout: NodeJS.Timeout;
    this.watcher = watch(dataDir, (_event: string, filename: string | null) => {
      if (filename !== 'config.json' && filename !== 'pending-storage.json') return;
      clearTimeout(timeout);
      timeout = setTimeout(() => this.load().then(() => this.logger.info(`${filename} reloaded`)), 100);
    });
  },
  stopped() {
    this.watcher?.close();
  },
  methods: {
    async readJson(filePath: string) {
      try {
        return JSON.parse(await readFile(filePath, 'utf8'));
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code !== 'ENOENT') this.logger.warn(`Could not read ${filePath}`, e);
        return null;
      }
    },
    async load() {
      this.config = (await this.readJson(this.configPath)) as AppConfig | null;
      this.pending = (await this.readJson(this.pendingPath)) as PendingStorage | null;
      this.publicData = undefined;
    },
    // Whether visitors who are not logged in can read the circles, which are given public access with the "Permissions" button
    async isDataPublic(ctx): Promise<boolean | undefined> {
      if (this.publicData && Date.now() - this.publicData.checkedAt < PUBLIC_DATA_CACHE) return this.publicData.value;
      try {
        this.circlesContainerUri ??= await this.getContainerUri(ctx, this.config!.storageWebId, CIRCLE_SHAPE_TREE);
        if (!this.circlesContainerUri) return undefined;
        const res = await fetch(this.circlesContainerUri, { headers: { Accept: 'application/ld+json' } });
        this.publicData = { value: res.ok, checkedAt: Date.now() };
        return res.ok;
      } catch (e) {
        this.logger.warn('Could not check if the data is public', e);
        return undefined;
      }
    },
    // The token of the user is only sent to the Pod provider of the group, which checks it
    async checkAdmin(authorization?: string) {
      if (!authorization?.startsWith('Bearer '))
        throw new Errors.MoleculerClientError('Authentication required', 401, 'UNAUTHORIZED');

      const group = await this.fetchGroup(this.config!.storageWebId);
      const username = [group['foaf:nick'], group.preferredUsername].flat().find(n => typeof n === 'string');
      if (!username) throw new Errors.MoleculerServerError('The group has no username', 500, 'NO_USERNAME');

      const res = await fetch(new URL(`/.account/${username}/me`, new URL(this.config!.storageWebId).origin), {
        headers: { Accept: 'application/json', Authorization: authorization }
      });
      if (res.status === 401) throw new Errors.MoleculerClientError('Authentication required', 401, 'UNAUTHORIZED');
      if (!res.ok)
        throw new Errors.MoleculerClientError(`Could not check your rights (${res.status})`, 403, 'FORBIDDEN');
      const { specialRights } = await res.json();
      if (!arrayOf(specialRights).some((right: string) => ADMIN_RIGHTS.includes(right)))
        throw new Errors.MoleculerClientError('Only the admins of the group can change the settings', 403, 'FORBIDDEN');
    }
  },
  actions: {
    async status(ctx) {
      return {
        configured: !!this.config,
        storageWebId: this.config?.storageWebId,
        name: this.config?.name,
        description: this.config?.description,
        thumbnail: this.config?.thumbnail,
        requireLogin: this.config?.requireLogin ?? true,
        // To warn the admins if visitors who are not logged in would see nothing
        publicData: this.config?.requireLogin === false ? await this.isDataPublic(ctx) : undefined
      };
    },
    // Only the admins of the group can change the settings
    async updateSettings(ctx) {
      const { requireLogin, name, description } = ctx.params;
      if (!this.config) throw new Errors.MoleculerClientError('The application is not configured', 403, 'FORBIDDEN');
      if (requireLogin !== undefined && typeof requireLogin !== 'boolean')
        throw new Errors.MoleculerClientError('requireLogin must be a boolean', 400, 'BAD_REQUEST');
      if (name !== undefined && !cleanText(name))
        throw new Errors.MoleculerClientError('The name cannot be empty', 400, 'BAD_REQUEST');
      if (description !== undefined && description !== null && typeof description !== 'string')
        throw new Errors.MoleculerClientError('description must be a string or null', 400, 'BAD_REQUEST');
      await this.checkAdmin(ctx.meta.authorization);

      if (requireLogin !== undefined) this.config.requireLogin = requireLogin;
      if (name !== undefined) this.config.name = cleanText(name);
      // A null description restores the one of the manifest
      if (description !== undefined) this.config.description = cleanText(description);
      await writeFile(this.configPath, JSON.stringify(this.config, null, 2));
      this.publicData = undefined;
      return this.actions.status();
    },
    getAppInfo(): AppInfo {
      const { name, description, thumbnail } = this.config ?? this.pending ?? {};
      return { name, description, thumbnail };
    },
    // The storages targeted by the access needs of the manifest, by key
    async getStorages() {
      if (this.config && !this.config.storageUri) {
        // Configured before the storage URI was kept
        const storage = await this.fetchGroup(this.config.storageWebId);
        this.config.storageUri = storage['pim:storage'];
        await writeFile(this.configPath, JSON.stringify(this.config, null, 2));
      }
      const storageUri = this.config ? this.config.storageUri : this.pending?.storageUri;
      return storageUri ? { organization: storageUri } : {};
    },
    // The name defaults to the one of the group
    async prepare(ctx): Promise<AppInfo> {
      const { storageWebId } = ctx.params;
      if (this.config) throw new Errors.MoleculerClientError('The application is already configured', 403, 'FORBIDDEN');

      const storage = await this.fetchGroup(storageWebId);
      if (!storage['pim:storage'])
        throw new Errors.MoleculerClientError('The group has no storage', 400, 'BAD_REQUEST');

      const previous: Partial<PendingStorage> = this.pending?.storageWebId === storageWebId ? this.pending : {};
      this.pending = {
        storageWebId,
        storageUri: storage['pim:storage'],
        name: cleanText(ctx.params.name) ?? previous.name ?? getName(storage),
        // A null description restores the one of the manifest
        description: 'description' in ctx.params ? cleanText(ctx.params.description) : previous.description,
        thumbnail: getIcon(storage),
        requireLogin:
          typeof ctx.params.requireLogin === 'boolean' ? ctx.params.requireLogin : (previous.requireLogin ?? true)
      };
      await writeFile(this.pendingPath, JSON.stringify(this.pending, null, 2));
      return this.actions.getAppInfo();
    },
    async configure(ctx) {
      const { storageWebId } = ctx.params;
      if (this.config) throw new Errors.MoleculerClientError('The application is already configured', 403, 'FORBIDDEN');
      const storage = await this.fetchGroup(storageWebId);

      if (!(await this.findRegistrationUri(ctx, storage))) {
        throw new Errors.MoleculerClientError('The application is not registered on this storage', 403, 'FORBIDDEN');
      }

      await ctx.call('task-statuses.createDefaults', { storageWebId });

      this.config = {
        podProviderUrl: new URL(storageWebId).origin,
        storageWebId,
        storageUri: storage['pim:storage'],
        ...(this.pending?.storageWebId === storageWebId && {
          name: this.pending.name,
          description: this.pending.description,
          thumbnail: this.pending.thumbnail,
          requireLogin: this.pending.requireLogin
        }),
        configuredAt: new Date().toISOString()
      };
      await writeFile(this.configPath, JSON.stringify(this.config, null, 2));
      if (this.pending) await rm(this.pendingPath, { force: true });
      this.pending = null;
      this.logger.info(`Application configured with storage ${storageWebId}`);

      return this.actions.status();
    }
  }
};

export default ConfigurationService;
