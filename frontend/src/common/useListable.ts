import { useCanWithoutCache } from '@refinedev/core';
import { useQueries } from '@tanstack/react-query';

// The resources whose list can be read, undefined while loading
// The key starts with 'access' so that useAccessControlRefresh checks them again
const useListable = (resources: string[]) => {
  const { can } = useCanWithoutCache();
  const results = useQueries({
    queries: resources.map(resource => ({
      queryKey: ['access', resource, 'list', 'menu'],
      queryFn: async () => (can ? (await can({ resource, action: 'list' })).can : true),
      retry: false
    }))
  });
  if (results.some(result => result.isLoading)) return undefined;
  return resources.filter((_resource, i) => results[i].data !== false);
};

export default useListable;
