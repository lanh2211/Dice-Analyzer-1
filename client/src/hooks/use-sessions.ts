import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

// Define the polling interval (5 seconds)
const REFRESH_INTERVAL = 5000;

export function useSessions() {
  return useQuery({
    queryKey: [api.sessions.list.path],
    queryFn: async () => {
      const res = await fetch(api.sessions.list.path);
      if (!res.ok) throw new Error("Failed to fetch sessions");
      return api.sessions.list.responses[200].parse(await res.json());
    },
    refetchInterval: REFRESH_INTERVAL,
  });
}

export function useStats() {
  return useQuery({
    queryKey: [api.sessions.stats.path],
    queryFn: async () => {
      const res = await fetch(api.sessions.stats.path);
      if (!res.ok) throw new Error("Failed to fetch stats");
      return api.sessions.stats.responses[200].parse(await res.json());
    },
    refetchInterval: REFRESH_INTERVAL,
  });
}

export function usePrediction() {
  return useQuery({
    queryKey: [api.sessions.prediction.path],
    queryFn: async () => {
      const res = await fetch(api.sessions.prediction.path);
      if (!res.ok) throw new Error("Failed to fetch prediction");
      return api.sessions.prediction.responses[200].parse(await res.json());
    },
    refetchInterval: REFRESH_INTERVAL,
  });
}

export function useNextSessionId() {
  return useQuery({
    queryKey: [api.sessions.nextSessionId.path],
    queryFn: async () => {
      const res = await fetch(api.sessions.nextSessionId.path);
      if (!res.ok) throw new Error("Failed to fetch next session id");
      return api.sessions.nextSessionId.responses[200].parse(await res.json());
    },
    refetchInterval: REFRESH_INTERVAL,
  });
}
