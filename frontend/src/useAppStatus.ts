import { createContext, useCallback, useContext, useEffect, useState } from 'react';

export interface AppStatus {
  configured: boolean;
  storageWebId?: string;
  name?: string;
  description?: string;
  thumbnail?: string;
  requireLogin: boolean;
  // Whether the circles can be read without being logged in, only known if no login is required
  publicData?: boolean;
}

const fetchStatus = async (): Promise<AppStatus> => {
  const res = await fetch('/api/status');
  if (!res.ok) throw new Error(`Status request failed (${res.status})`);
  return res.json();
};

const useAppStatus = () => {
  const [status, setStatus] = useState<AppStatus>();
  const [error, setError] = useState<Error>();

  useEffect(() => {
    fetchStatus().then(setStatus).catch(setError);
  }, []);

  return { status, setStatus, error };
};

export const AppStatusContext = createContext<{ status?: AppStatus; setStatus: (status: AppStatus) => void }>({
  setStatus: () => {}
});

export const useAppStatusContext = () => useContext(AppStatusContext);

export const useRefreshAppStatus = () => {
  const { setStatus } = useAppStatusContext();
  return useCallback(() => fetchStatus().then(setStatus), [setStatus]);
};

export default useAppStatus;
