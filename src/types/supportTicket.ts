import type { Badge } from "@/types/common";

export type SupportWorkerKind = "rider" | "picker";

export interface TicketMessage {
  from: string;
  text: string;
  time: string;
  internal: boolean;
  /** Status/assignment audit entry rather than a conversation message. */
  system?: boolean;
}

export interface SupportTicket {
  id: string;
  person: string;
  issue: string;
  context: string;
  priority: string;
  agent: string;
  age: string;
  status: Badge;
  thread: TicketMessage[];
}

export interface SupportAgent {
  id: string;
  name: string;
  email: string;
}
