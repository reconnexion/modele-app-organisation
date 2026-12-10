import { CLIENT_DOCUMENT, generateDocuments, readManifest } from '@activitypods/app-manifest';
import type { ServiceSchema } from 'moleculer';
import type { AppInfo } from './configuration.ts';

const SECURITY_CONTEXT = {
  sec: 'https://w3id.org/security#',
  publicKey: { '@id': 'sec:publicKey', '@type': '@id' },
  owner: { '@id': 'sec:owner', '@type': '@id' },
  publicKeyPem: 'sec:publicKeyPem'
};

const ClientDocumentsService: ServiceSchema = {
  name: 'client-documents',
  settings: {
    manifestPath: null,
    publicUrl: null
  },
  dependencies: ['agent', 'configuration'],
  actions: {
    // The types of data of the storage of the app, given in the manifest
    async getStorageShapeTrees() {
      const manifest = await readManifest(this.settings.manifestPath);
      const needs = Object.entries(manifest.accessNeeds as Record<string, any>)
        .filter(([key]) => key !== '@user')
        .flatMap(([, group]) => [...(group.required ?? []), ...(group.optional ?? [])]);
      return [...new Set(needs.filter(need => typeof need === 'object').map(need => need.shapeTreeUri))];
    },
    async get(ctx) {
      const { path } = ctx.params;
      const { manifestPath, publicUrl } = this.settings;

      // Read on every call, so that changes to the manifest are taken into account without restarting
      const manifest = await readManifest(manifestPath);
      const { name, description, thumbnail }: AppInfo = await ctx.call('configuration.getAppInfo');
      const documents: Record<string, any> = generateDocuments(
        { ...manifest, ...(name && { name }), ...(description && { description }), ...(thumbnail && { thumbnail }) },
        publicUrl,
        { storages: await ctx.call('configuration.getStorages') }
      );
      const document = documents[path];
      if (!document || path !== CLIENT_DOCUMENT) return document ?? null;

      const clientId = new URL(CLIENT_DOCUMENT, publicUrl).href;
      return {
        ...document,
        '@context': [...document['@context'], SECURITY_CONTEXT],
        publicKey: {
          id: `${clientId}#main-key`,
          owner: clientId,
          publicKeyPem: await ctx.call('agent.getPublicKey')
        }
      };
    }
  }
};

export default ClientDocumentsService;
