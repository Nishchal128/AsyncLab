import { Injectable } from '@nestjs/common';
import { VM } from 'vm2';

type ExecutionError = {
  name: string;
  message: string;
};

@Injectable()
export class ExecutionService {
  private readonly blockedPatterns = [
    /\brequire\s*\(/,
    /\bprocess\b/,
    /\bglobal\b/,
    /\bglobalThis\b/,
    /\bmodule\b/,
    /\bchild_process\b/,
    /\bfs\b/,
    /\bnet\b/,
    /\bhttp\b/,
    /\beval\s*\(/,
    /Function\s*\(/,
  ];

  async executeCode(
    code: string,
  ): Promise<{ output: string | null; error?: string; errorDetails?: ExecutionError }> {
    const blocked = this.blockedPatterns.find((pattern) => pattern.test(code));
    if (blocked) {
      return {
        output: null,
        error: 'Use of restricted API detected.',
        errorDetails: {
          name: 'SecurityError',
          message: 'Your code includes a restricted API or global access pattern.',
        },
      };
    }

    try {
      const vm = new VM({
        timeout: 2000,
        eval: false,
        wasm: false,
        allowAsync: true,
        sandbox: {},
      });

      const wrappedCode = `
        "use strict";
        const __logs = [];
        const console = {
          log: (...args) => {
            __logs.push(args.map((arg) =>
              typeof arg === "object" ? JSON.stringify(arg) : String(arg)
            ).join(" "));
          },
          error: (...args) => {
            __logs.push("ERROR: " + args.map((arg) =>
              typeof arg === "object" ? JSON.stringify(arg) : String(arg)
            ).join(" "));
          }
        };

        (async () => {
          let __result;
          try {
            __result = await (async () => {
              ${code}
            })();
          } catch (err) {
            throw err;
          }

          let __output = __logs.join("\\n");
          if (__result !== undefined) {
            const rendered = typeof __result === "object"
              ? JSON.stringify(__result)
              : String(__result);
            __output = __output ? __output + "\\n" + rendered : rendered;
          }

          if (__output.length > 5000) {
            __output = __output.slice(0, 5000) + "\\n...output truncated";
          }
          return { output: __output || null };
        })()
      `;

      const executionResult = await vm.run(wrappedCode);
      return executionResult;
    } catch (error: any) {
      const errorDetails: ExecutionError = {
        name: error?.name || 'ExecutionError',
        message: error?.message || 'Unknown execution error',
      };

      if (errorDetails.message.includes('Script execution timed out')) {
        return {
          output: null,
          error: 'Execution timed out (max 2 seconds).',
          errorDetails: { name: 'TimeoutError', message: errorDetails.message },
        };
      }

      return {
        output: null,
        error: errorDetails.message,
        errorDetails,
      };
    }
  }
}
