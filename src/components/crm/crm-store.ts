import type { Op } from "@/lib/crm/store";
import type { Contact } from "@/lib/crm/types";
import type { GitHubError } from "@/lib/github/repo-file";

/** What the CRM screens need from a data source: the GitHub repo (use-contacts.ts) or the in-memory demo. */
export type CrmStore = {
  contacts: Contact[];
  loading: boolean;
  saving: boolean;
  error: GitHubError | null;
  reload: () => Promise<void>;
  mutate: (op: Op, message: string) => Promise<boolean>;
};
