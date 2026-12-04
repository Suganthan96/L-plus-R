import { Mastra } from "@mastra/core";
import { calliope } from "../agents/calliope.js";
import { selene } from "../agents/selene.js";
import { guardianCycle } from "../workflows/guardianCycle.js";

// Keys must match what's passed to mastra.getAgent() in workflow steps
export const mastra = new Mastra({
  agents:    { calliope, selene },
  workflows: { guardianCycle },
});
