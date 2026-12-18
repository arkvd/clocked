import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  BaseShiftSchema,
  PeriodSchema,
} from "../../server/src/schemas/schemas.ts";
import { createShift, errorMsg, getHours } from "./api.ts";

const server = new McpServer({ name: "clocked-mcp", version: "1.0.0" });

server.registerTool(
  "create_shift",
  {
    description:
      "Logs a work shift in Clocked for the signed-in user. " +
      "shiftDate is optional: leave it out to log the shift for today. " +
      "For any other day, send the calendar date as YYYY-MM-DD (e.g. 2026-12-14). " +
      "shiftType is one of fullDay, halfDay or customDay. " +
      "shiftHours is between 0 and 8, with at most one decimal (e.g. 7.5).",
    inputSchema: BaseShiftSchema,
  },
  async ({ shiftDate, shiftType, shiftHours }) => {
    const result = await createShift(shiftDate, shiftType, shiftHours);
    if (!result) {
      return {
        content: [{ type: "text", text: errorMsg }],
        isError: true,
      };
    }
    return { content: [{ type: "text", text: result.message }] };
  },
);

server.registerTool(
  "get_hours",
  {
    description:
      "Gets the total hours worked in one pay period in Clocked. " +
      "Pay periods are half-months: period 1 is the 1st–15th, period 2 is the 16th–end of month. " +
      "period format is YYYY-MM-N, e.g. 2026-12-2 for Dec 16–31, 2026. " +
      "For 'this pay period', work out today's date in the user's local timezone first.",
    inputSchema: PeriodSchema,
  },
  async ({ period }) => {
    const result = await getHours(period);
    if (!result) {
      return {
        content: [{ type: "text", text: errorMsg }],
        isError: true,
      };
    }
    return { content: [{ type: "text", text: String(result) }] };
  },
);

await server.connect(new StdioServerTransport()); // stdin/stdout transport
