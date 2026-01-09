import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export function useScans() {
  return useQuery({
    queryKey: [api.scans.list.path],
    queryFn: async () => {
      const res = await fetch(api.scans.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch scans");
      return api.scans.list.responses[200].parse(await res.json());
    },
  });
}

export function useScan(id: number) {
  return useQuery({
    queryKey: [api.scans.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.scans.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) throw new Error("Scan not found");
      if (!res.ok) throw new Error("Failed to fetch scan details");
      return api.scans.get.responses[200].parse(await res.json());
    },
    refetchInterval: (query) => {
      // Poll if status is processing or pending
      const status = query.state.data?.status;
      return status === "pending" || status === "processing" ? 2000 : false;
    }
  });
}

export function useUploadScan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const res = await fetch(api.scans.upload.path, {
        method: api.scans.upload.method,
        body: formData,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Upload failed");
      return api.scans.upload.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.scans.list.path] });
    },
  });
}

export function useDeleteScan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.scans.delete.path, { id });
      const res = await fetch(url, {
        method: api.scans.delete.method,
        credentials: "include",
      });
      // 204 No Content is a success response
      if (!res.ok && res.status !== 204) throw new Error("Delete failed");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.scans.list.path] });
    },
  });
}

export function useScanFile(scanId: number, filePath?: string) {
  return useQuery({
    queryKey: [api.scans.getFile.path, scanId, filePath],
    queryFn: async () => {
      if (!filePath) return null;
      const url = buildUrl(api.scans.getFile.path, { id: scanId }) + `?path=${encodeURIComponent(filePath)}`;
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) throw new Error("File not found");
      if (!res.ok) throw new Error("Failed to fetch file content");
      return api.scans.getFile.responses[200].parse(await res.json());
    },
    enabled: !!filePath,
  });
}

export function useAdminStats() {
  return useQuery({
    queryKey: [api.admin.stats.path],
    queryFn: async () => {
      const res = await fetch(api.admin.stats.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch stats");
      return api.admin.stats.responses[200].parse(await res.json());
    },
  });
}

export function useAdminUsers() {
  return useQuery({
    queryKey: [api.admin.users.path],
    queryFn: async () => {
      const res = await fetch(api.admin.users.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch users");
      return api.admin.users.responses[200].parse(await res.json());
    },
  });
}
