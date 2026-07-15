// LLM Runtime stream tests
import {
  createAssistantMessageEventStream,
  type AssistantMessage,
  type Model,
} from "@openclaw/llm-core";
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { registerApiProvider, unregisterApiProviders } from "./api-registry.js";
import { stream, complete, streamSimple, completeSimple } from "./stream.js";

const TEST_SOURCE_ID = "test:llm-runtime-stream";

const model = {
  id: "test-model",
  name: "Test Model",
  api: "test-api",
  provider: "test-provider",
  baseUrl: "https://example.invalid",
  input: ["text"],
  reasoning: false,
  contextWindow: 1000,
  maxTokens: 100,
  cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
} satisfies Model;

const context = { messages: [] };

describe("LLM stream functions", () => {
  afterEach(() => {
    unregisterApiProviders(TEST_SOURCE_ID);
  });

  it("throws error when no provider is registered", async () => {
    expect(() => stream(model, context)).toThrow("No API provider registered for api: test-api");
    await expect(complete(model, context)).rejects.toThrow(
      "No API provider registered for api: test-api",
    );
    expect(() => streamSimple(model, context)).toThrow(
      "No API provider registered for api: test-api",
    );
    await expect(completeSimple(model, context)).rejects.toThrow(
      "No API provider registered for api: test-api",
    );
  });

  describe("with registered provider", () => {
    const mockAssistantMessage: AssistantMessage = {
      role: "assistant",
      content: [{ type: "text", text: "Hello" }],
    };
    let mockStream: ReturnType<typeof vi.fn>;
    let mockStreamSimple: ReturnType<typeof vi.fn>;

    beforeEach(() => {
      mockStream = vi.fn().mockImplementation(() => {
        const eventStream = createAssistantMessageEventStream();
        queueMicrotask(() => {
          eventStream.push({ type: "done", message: mockAssistantMessage });
        });
        return eventStream;
      });
      mockStreamSimple = vi.fn().mockImplementation(() => {
        const eventStream = createAssistantMessageEventStream();
        queueMicrotask(() => {
          eventStream.push({ type: "done", message: mockAssistantMessage });
        });
        return eventStream;
      });

      registerApiProvider(
        {
          api: "test-api",
          stream: mockStream,
          streamSimple: mockStreamSimple,
        },
        TEST_SOURCE_ID,
      );
    });

    it("stream calls provider.stream and returns an event stream", () => {
      const options = { signal: new AbortController().signal };
      const eventStream = stream(model, context, options);
      expect(mockStream).toHaveBeenCalledWith(model, context, options);
      expect(eventStream).toBeDefined();
    });

    it("complete calls stream and resolves the final message", async () => {
      const options = { signal: new AbortController().signal };
      const result = await complete(model, context, options);
      expect(mockStream).toHaveBeenCalledWith(model, context, options);
      expect(result).toEqual(mockAssistantMessage);
    });

    it("streamSimple calls provider.streamSimple and returns an event stream", () => {
      const options = {};
      const eventStream = streamSimple(model, context, options);
      expect(mockStreamSimple).toHaveBeenCalledWith(model, context, options);
      expect(eventStream).toBeDefined();
    });

    it("completeSimple calls streamSimple and resolves the final message", async () => {
      const options = {};
      const result = await completeSimple(model, context, options);
      expect(mockStreamSimple).toHaveBeenCalledWith(model, context, options);
      expect(result).toEqual(mockAssistantMessage);
    });
  });
});
