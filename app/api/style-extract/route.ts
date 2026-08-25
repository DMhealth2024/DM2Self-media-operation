import OpenAI from "openai";
import { NextResponse } from "next/server";

type CreatorProfile = {
  tone: string;
  audience: string;
  styleKeywords: string[];
  structurePreference: string;
  tabooWords: string[];
};

function parseJsonProfile(value: string): CreatorProfile {
  const parsed = JSON.parse(value) as { profile?: CreatorProfile } & CreatorProfile;
  const profile = parsed.profile ?? parsed;
  if (!profile.tone || !profile.audience || !Array.isArray(profile.styleKeywords)) {
    throw new Error("AI 返回结构异常");
  }
  return {
    tone: profile.tone,
    audience: profile.audience,
    styleKeywords: profile.styleKeywords,
    structurePreference: profile.structurePreference || "观点先行，分段拆解，结尾给行动建议。",
    tabooWords: Array.isArray(profile.tabooWords) ? profile.tabooWords : []
  };
}

function formatApiError(error: unknown) {
  const message = error instanceof Error ? error.message : "人设提取失败";
  if (message === "Connection error." || message.includes("fetch failed")) {
    return "DeepSeek 连接失败：请确认本地服务有外网访问权限，且网络可访问 api.deepseek.com";
  }
  return message;
}

export async function POST(request: Request) {
  try {
    const apiKey = process.env.DEEPSEEK_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ success: false, error: "请先配置 DEEPSEEK_API_KEY" }, { status: 400 });
    }

    const body = await request.json();
    const samples = Array.isArray(body.samples) ? body.samples.filter((item: unknown) => typeof item === "string" && item.trim()) : [];
    if (samples.length < 3) {
      return NextResponse.json({ success: false, error: "请提供 3 篇文章样本" }, { status: 400 });
    }

    const client = new OpenAI({
      apiKey,
      baseURL: "https://api.deepseek.com"
    });

    const completion = await client.chat.completions.create({
      model: process.env.DEEPSEEK_MODEL || "deepseek-chat",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: "你是个人 IP 内容顾问。请只返回 JSON，结构为 {\"profile\":{\"tone\":\"\",\"audience\":\"\",\"styleKeywords\":[],\"structurePreference\":\"\",\"tabooWords\":[]}}。所有字段值必须使用简体中文，不要输出英文短语。"
        },
        {
          role: "user",
          content: `请根据以下 3 篇文章提取稳定中文文风画像，避免评价作者，只输出可用于后续内容生成的结构化结果。要求 tone、audience、styleKeywords、structurePreference、tabooWords 的值全部为简体中文。\n\n${samples.map((sample: string, index: number) => `样本${index + 1}：\n${sample}`).join("\n\n")}`
        }
      ]
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) throw new Error("AI 未返回内容");

    return NextResponse.json({
      success: true,
      profile: parseJsonProfile(content),
      warning: "AI 分析结果需人工确认"
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: formatApiError(error) }, { status: 500 });
  }
}
