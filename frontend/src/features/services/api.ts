import { http } from "@/lib/api/http";
import type { NewHelpRequest, NewVolunteer } from "@/lib/api/types";
import { voterHeaders } from "@/lib/voter-id";

// Browser-only calls: they send this device's anonymous id (for the daily limit).

export const offerHelp = (volunteer: NewVolunteer) =>
  http<{ id: string }>("/services/volunteers", { method: "POST", body: volunteer, headers: voterHeaders() });

export const askForHelp = (request: NewHelpRequest) =>
  http<{ id: string }>("/services/requests", { method: "POST", body: request, headers: voterHeaders() });
