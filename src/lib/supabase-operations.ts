import { supabase } from "@/integrations/supabase/client";

interface EdgeFunctionResponse<T> {
  success?: boolean;
  found?: boolean;
  data?: T;
  message?: string;
  error?: string;
}

const readLocalStorageArray = <T>(key: string): T[] => {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    return JSON.parse(raw) as T[];
  } catch {
    return [];
  }
};

const writeLocalStorageArray = <T>(key: string, value: T[]) => {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage errors so the UI keeps working.
  }
};

const shouldUseEdgeFunctions = () => import.meta.env.VITE_USE_EDGE_FUNCTIONS === "true";

const tryInvokeEdgeFunction = async <T>(functionName: string, body: Record<string, unknown>): Promise<T | null> => {
  if (!shouldUseEdgeFunctions()) return null;

  try {
    const { data, error } = await supabase.functions.invoke(functionName, { body });
    if (error) return null;
    return data as T;
  } catch {
    return null;
  }
};

const buildLocalRecord = (payload: Record<string, unknown>, fallbackId: string) => ({
  ...payload,
  id: (payload.id as string | undefined) || fallbackId,
  created_at: new Date().toISOString(),
});

export const persistBatchRecord = async (payload: Record<string, unknown>) => {
  const normalizedPayload = {
    ...payload,
    status: (payload.status as string | undefined) || "active",
  };

  const { data, error } = await supabase
    .from("batches")
    .insert([normalizedPayload])
    .select()
    .single();

  if (!error && data) {
    return { data, usedEdgeFunction: false };
  }

  const edgeData = await tryInvokeEdgeFunction<EdgeFunctionResponse<unknown>>("create-batch", normalizedPayload);
  if (edgeData?.success !== false && edgeData) {
    return { data: edgeData?.data ?? edgeData, usedEdgeFunction: true };
  }

  const record = buildLocalRecord(normalizedPayload, (normalizedPayload.batch_id as string | undefined) || `local-${Date.now()}`);
  const records = readLocalStorageArray<Record<string, unknown>>("vaxledger-batches");
  writeLocalStorageArray("vaxledger-batches", [...records, record]);

  return { data: record, usedEdgeFunction: false };
};

export const persistShipmentRecord = async (payload: Record<string, unknown>) => {
  const normalizedPayload = {
    ...payload,
    status: (payload.status as string | undefined) || "In Transit",
  };

  const { data, error } = await supabase
    .from("shipments")
    .insert([normalizedPayload])
    .select()
    .single();

  if (!error && data) {
    return { data, usedEdgeFunction: false };
  }

  const edgeData = await tryInvokeEdgeFunction<EdgeFunctionResponse<unknown>>("create-shipment", normalizedPayload);
  if (edgeData?.success !== false && edgeData) {
    return { data: edgeData?.data ?? edgeData, usedEdgeFunction: true };
  }

  const record = buildLocalRecord(normalizedPayload, (normalizedPayload.shipment_id as string | undefined) || `local-${Date.now()}`);
  const records = readLocalStorageArray<Record<string, unknown>>("vaxledger-shipments");
  writeLocalStorageArray("vaxledger-shipments", [...records, record]);

  return { data: record, usedEdgeFunction: false };
};

export const persistAdministrationRecord = async (payload: Record<string, unknown>) => {
  const { data, error } = await supabase
    .from("administrations")
    .insert([payload])
    .select()
    .single();

  if (!error && data) {
    return { data, usedEdgeFunction: false };
  }

  const edgeData = await tryInvokeEdgeFunction<EdgeFunctionResponse<unknown>>("record-administration", payload);
  if (edgeData?.success !== false && edgeData) {
    return { data: edgeData?.data ?? edgeData, usedEdgeFunction: true };
  }

  const record = buildLocalRecord(payload, `local-${Date.now()}`);
  const records = readLocalStorageArray<Record<string, unknown>>("vaxledger-administrations");
  writeLocalStorageArray("vaxledger-administrations", [...records, record]);

  return { data: record, usedEdgeFunction: false };
};

export const retrieveBatchVerification = async (batchId: string) => {
  const { data: batch, error } = await supabase
    .from("batches")
    .select("*")
    .eq("batch_id", batchId)
    .maybeSingle();

  if (!error && batch) {
    return { data: { success: true, found: true, data: batch }, usedEdgeFunction: false };
  }

  const edgeData = await tryInvokeEdgeFunction<EdgeFunctionResponse<unknown>>("verify-batch", { batch_id: batchId });
  if (edgeData?.success !== false && edgeData) {
    return { data: edgeData, usedEdgeFunction: true };
  }

  const batches = readLocalStorageArray<Record<string, unknown>>("vaxledger-batches");
  const storedBatch = batches.find((item) => item.batch_id === batchId);

  if (!storedBatch) {
    return {
      data: { success: false, found: false, message: "Batch not found" },
      usedEdgeFunction: false,
    };
  }

  return {
    data: { success: true, found: true, data: storedBatch },
    usedEdgeFunction: false,
  };
};

export const retrieveVaccineData = async (batchId: string) => {
  const { data: batch, error: batchError } = await supabase
    .from("batches")
    .select("*")
    .eq("batch_id", batchId)
    .maybeSingle();

  if (!batchError && batch) {
    const { data: shipments, error: shipmentsError } = await supabase
      .from("shipments")
      .select("*")
      .eq("batch_id", batchId);

    if (shipmentsError) {
      throw shipmentsError;
    }

    const { data: administrations, error: administrationsError } = await supabase
      .from("administrations")
      .select("*")
      .eq("batch_id", batchId);

    if (administrationsError) {
      throw administrationsError;
    }

    return {
      data: {
        success: true,
        found: true,
        data: {
          batch,
          shipments: shipments || [],
          administrations: administrations || [],
        },
      },
      usedEdgeFunction: false,
    };
  }

  const edgeData = await tryInvokeEdgeFunction<EdgeFunctionResponse<unknown>>("get-vaccine-data", { batch_id: batchId });
  if (edgeData?.success !== false && edgeData) {
    return { data: edgeData, usedEdgeFunction: true };
  }

  const batches = readLocalStorageArray<Record<string, unknown>>("vaxledger-batches");
  const storedBatch = batches.find((item) => item.batch_id === batchId);

  if (!storedBatch) {
    return {
      data: { success: false, found: false, message: "Batch not found" },
      usedEdgeFunction: false,
    };
  }

  const shipments = readLocalStorageArray<Record<string, unknown>>("vaxledger-shipments").filter((item) => item.batch_id === batchId);
  const administrations = readLocalStorageArray<Record<string, unknown>>("vaxledger-administrations").filter((item) => item.batch_id === batchId);

  return {
    data: {
      success: true,
      found: true,
      data: {
        batch: storedBatch,
        shipments,
        administrations,
      },
    },
    usedEdgeFunction: false,
  };
};
