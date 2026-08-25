import OpenAI from "openai";
import { NextResponse } from "next/server";

type AiTask = "title" | "outline" | "monthly_review" | "production_tool";

const warning = "AI 内容需经医学与合规审核后使用";

const responseSchemas: Record<AiTask, Record<string, unknown>> = {
  title: {
    type: "object",
    additionalProperties: false,
    required: ["titles"],
    properties: {
      titles: {
        type: "array",
        minItems: 5,
        maxItems: 5,
        items: {
          type: "object",
          additionalProperties: false,
          required: ["platform", "title", "reason"],
          properties: {
            platform: { type: "string" },
            title: { type: "string" },
            reason: { type: "string" }
          }
        }
      }
    }
  },
  outline: {
    type: "object",
    additionalProperties: false,
    required: ["outline", "draft", "riskNotes"],
    properties: {
      outline: { type: "string" },
      draft: { type: "string" },
      riskNotes: {
        type: "array",
        items: { type: "string" }
      }
    }
  },
  monthly_review: {
    type: "object",
    additionalProperties: false,
    required: ["summary", "suggestions", "nextActions"],
    properties: {
      summary: { type: "string" },
      suggestions: {
        type: "array",
        items: { type: "string" }
      },
      nextActions: {
        type: "array",
        items: { type: "string" }
      }
    }
  },
  production_tool: {
    type: "object",
    additionalProperties: false,
    required: ["workDraft", "qualitySuggestions", "nextActions", "riskNotes"],
    properties: {
      workDraft: { type: "string" },
      qualitySuggestions: {
        type: "array",
        items: { type: "string" }
      },
      nextActions: {
        type: "array",
        items: { type: "string" }
      },
      riskNotes: {
        type: "array",
        items: { type: "string" }
      }
    }
  }
};

function buildPrompt(task: AiTask, payload: unknown) {
  return [
    "你是医疗健康行业自媒体运营助手，服务于企业内部 Work OS。",
    "你的输出必须使用简体中文，语气克制、专业、可执行。",
    "不得承诺疗效，不得替代医学审核或合规审核，不得编造文献来源。",
    "如果参考资料不足，请明确提示需要补充来源。",
    `当前任务：${task}`,
    `业务上下文 JSON：${JSON.stringify(payload)}`
  ].join("\n");
}

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { success: false, error: "请先配置 OPENAI_API_KEY", warning },
      { status: 400 }
    );
  }

  let body: { task?: AiTask; content?: unknown; contents?: unknown[]; module?: string; template?: string; moduleConfig?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "请求格式错误", warning },
      { status: 400 }
    );
  }

  if (!body.task || !["title", "outline", "monthly_review", "production_tool"].includes(body.task)) {
    return NextResponse.json(
      { success: false, error: "不支持的 AI 任务", warning },
      { status: 400 }
    );
  }

  const client = new OpenAI({ apiKey });
  const model = process.env.OPENAI_MODEL || "gpt-5.6-luna";

  try {
    const response = await client.responses.create({
      model,
      input: buildPrompt(body.task, { content: body.content ?? null, contents: body.contents ?? [], module: body.module ?? "", template: body.template ?? "", moduleConfig: body.moduleConfig ?? null }),
      text: {
        format: {
          type: "json_schema",
          name: `content_ops_${body.task}`,
          strict: true,
          schema: responseSchemas[body.task]
        }
      }
    });

    const parsed = JSON.parse(response.output_text);
    return NextResponse.json({ success: true, result: parsed, warning });
  } catch (error) {
    const message = error instanceof Error ? error.message : "AI 调用失败";
    return NextResponse.json(
      { success: false, error: message, warning },
      { status: 500 }
    );
  }
}
