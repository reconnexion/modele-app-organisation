import { Errors, type ServiceSchema } from 'moleculer';
import { arrayOf } from '@activitypods/agent';

const TASK_STATUS_SHAPE_TREE = 'https://shapes.activitypods.org/shapetrees/pair/TaskStatus';

// Created in this order, which is the one shown to users
const DEFAULT_TASK_STATUSES = [
  { fr: 'En attente', en: 'Waiting' },
  { fr: 'Prêt à démarrer', en: 'Ready' },
  { fr: 'En cours', en: 'In progress' },
  { fr: 'Fait', en: 'Done' }
];

const TaskStatusesService: ServiceSchema = {
  name: 'task-statuses',
  dependencies: ['pod-resources', 'pod-containers'],
  actions: {
    // Statuses already there (e.g. an existing data space) are kept
    async createDefaults(ctx) {
      const { storageWebId } = ctx.params;
      const containerUri: string | null = await ctx.call('pod-containers.getByShapeTree', {
        podWebId: storageWebId,
        shapeTreeUri: TASK_STATUS_SHAPE_TREE
      });
      if (!containerUri)
        throw new Errors.MoleculerServerError('No container for the task statuses', 500, 'NO_CONTAINER');

      const container: any = await ctx.call('pod-resources.list', { containerUri });
      if (arrayOf(container['ldp:contains']).length > 0) return;

      for (const labels of DEFAULT_TASK_STATUSES) {
        await ctx.call('pod-resources.post', {
          containerUri,
          resource: {
            '@context': { pair: 'http://virtual-assembly.org/ontologies/pair#' },
            '@type': 'pair:TaskStatus',
            'pair:label': Object.entries(labels).map(([language, value]) => ({
              '@value': value,
              '@language': language
            }))
          }
        });
      }
      this.logger.info(`Default task statuses created in ${containerUri}`);
    }
  }
};

export default TaskStatusesService;
