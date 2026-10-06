import { describe, expect, it } from "vitest";
import { WORKSPACE_MODULE_IDS } from "@/services/workspace/workspaceModuleIds";
import { WORKSPACE_CONFIGS } from "@/services/workspace/workspaceData";

describe("WORKSPACE_MODULE_IDS", () => {
  it("only routes module ids that have a WORKSPACE_CONFIGS entry", () => {
    const configKeys = Object.keys(WORKSPACE_CONFIGS);
    expect(configKeys).toEqual(expect.arrayContaining([...WORKSPACE_MODULE_IDS]));
  });
});
