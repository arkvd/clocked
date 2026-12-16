import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { BaseShiftSchema } from "../../server/src/schemas/schemas.ts";
import { authRequest } from "./utils.ts";

const token = process.env.TOKEN;
const server = new McpServer({ name: "clocked-mcp", version: "1.0.0" });

interface IData {
  message: string;
  error?: {
    message: string;
  };
}

let errorMsg: string;

async function createShift(
  date: string | undefined,
  type: string,
  hours: number,
) {
  if (!token) {
    errorMsg = "Token wasn't found. Please log in again.";
    return;
  }
  const body = {
    shiftDate: date,
    shiftType: type,
    shiftHours: hours,
  };
  const response = await fetch(
    "http://localhost:3000/api/shifts",
    authRequest("POST", token, body),
  );
  const data: IData = await response.json();

  if (!response.ok) {
    console.error(data.error?.message);
    errorMsg = data.error?.message ?? "Couldn't create the shift";
    return;
  }
  return data;
}

server.registerTool(
  "create_shift",
  {
    description: "Creates a shift into clocked",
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

await server.connect(new StdioServerTransport()); // stdin/stdout transport
