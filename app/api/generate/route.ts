import OpenAI from "openai";
import { NextResponse } from "next/server";

type CreatorPlatformKey = "wechat" | "xiaohongshu" | "zhihu" | "shipinhao";

type CreatorProfile = {
  tone: string;
  audience: string;
  styleKeywords: string[];
  structurePreference: string;
  tabooWords: string[];
};

type ContentSopTemplate = {
  name: string;
  category: string;
  version?: string;
  scope?: string;
  defaultPlatforms?: string[];
  defaultAudience?: string;
  articleStructure?: string[];
  expressionRules?: string[];
  forbiddenExpressions?: string[];
  requiredQualityChecks?: string[];
  personaCard: Record<string, string>;
  topicCard: Record<string, string>;
  contentSop: Record<string, string>;
  platformRequirements: Record<CreatorPlatformKey, string>;
  rules: {
    minLength?: number;
    maxLength?: number;
  };
};

type CreatorProductionSheet = {
  targetReader: string;
  corePoint: string;
  contentType: string;
  platforms: CreatorPlatformKey[];
  keyPrompts: string;
  contentGoal: string;
  evidenceMaterials: string;
  contentBrief?: string;
  cta: string;
  referenceNotes?: string;
  referenceAssets?: Array<{
    name: string;
    type: string;
    size: number;
  }>;
};

const platformNames: Record<CreatorPlatformKey, string> = {
  wechat: "公众号",
  xiaohongshu: "小红书",
  zhihu: "知乎",
  shipinhao: "视频号"
};

function emptyQuality() {
  return {
    passed: false,
    wordCount: 0,
    sensitiveWords: [],
    warnings: [],
    suggestions: ["请在前端完成本地质检"]
  };
}

function parseResults(value: string) {
  const parsed = JSON.parse(value) as { results?: Array<{ platform: CreatorPlatformKey; title: string; markdown: string }> };
  if (!Array.isArray(parsed.results)) {
    throw new Error("AI 返回结构异常");
  }
  return parsed.results.map((item) => {
    if (!item.platform || !item.title || !item.markdown) {
      throw new Error("AI 返回结构异常");
    }
    return { ...item, qualityReport: emptyQuality() };
  });
}

function formatApiError(error: unknown) {
  const message = error instanceof Error ? error.message : "多平台内容生成失败";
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
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const productionSheet = body.productionSheet as CreatorProductionSheet | undefined;
    const platforms = Array.isArray(productionSheet?.platforms) ? productionSheet.platforms.filter((item: string) => ["wechat", "xiaohongshu", "zhihu", "shipinhao"].includes(item)) : [];
    const profile = body.profile as CreatorProfile | undefined;
    const selectedTemplate = body.selectedTemplate as ContentSopTemplate | undefined;

    if (!title) {
      return NextResponse.json({ success: false, error: "请提供主标题" }, { status: 400 });
    }
    if (platforms.length === 0) {
      return NextResponse.json({ success: false, error: "请在内容生产单中至少选择一个平台" }, { status: 400 });
    }
    if (!selectedTemplate?.personaCard || !selectedTemplate.topicCard || !selectedTemplate.contentSop || !selectedTemplate.platformRequirements) {
      return NextResponse.json({ success: false, error: "请先选择一套内容模板（SOP）" }, { status: 400 });
    }
    const contentBrief = productionSheet?.contentBrief || [productionSheet?.corePoint, productionSheet?.evidenceMaterials, productionSheet?.keyPrompts].filter(Boolean).join("\n");
    const targetReader = productionSheet?.targetReader?.trim() || selectedTemplate.defaultAudience || selectedTemplate.topicCard.targetReaderRule || "按所选内容模板判断目标读者";
    const contentType = productionSheet?.contentType?.trim() || selectedTemplate.category || selectedTemplate.scope || "按所选内容模板判断内容类型";
    const contentGoal = productionSheet?.contentGoal?.trim() || selectedTemplate.topicCard.goalRule || "按所选内容模板判断内容目标";
    const cta = productionSheet?.cta?.trim() || selectedTemplate.topicCard.ctaRule || "按所选内容模板生成合适的行动引导";
    const contentBriefForPrompt = contentBrief || [
      selectedTemplate.topicCard.corePointRule ? `核心观点规则：${selectedTemplate.topicCard.corePointRule}` : "",
      selectedTemplate.topicCard.evidenceRule ? `证据素材规则：${selectedTemplate.topicCard.evidenceRule}` : "",
      selectedTemplate.contentSop.structure ? `内容结构：${selectedTemplate.contentSop.structure}` : ""
    ].filter(Boolean).join("\n");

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
          content: "你是个人 IP 多平台内容生产助手。只返回 JSON，结构为 {\"results\":[{\"platform\":\"wechat|xiaohongshu|zhihu|shipinhao\",\"title\":\"\",\"markdown\":\"\"}]}。title 和 markdown 必须使用简体中文，不要输出英文内容。不要替用户做医学或合规审核结论。"
        },
        {
          role: "user",
          content: [
            `主标题：${title}`,
            "以下是唯一内容生产单。除人设画像和所选内容模板（SOP）外，不要使用其他页面信息扩写或推断。",
            `目标读者：${targetReader}`,
            `内容要点：${contentBriefForPrompt}`,
            `内容类型：${contentType}`,
            `内容目标：${contentGoal}`,
            `参考资料说明：${productionSheet?.referenceNotes || "无"}`,
            `参考资料文件清单：${JSON.stringify(productionSheet?.referenceAssets || [])}`,
            `CTA：${cta}`,
            `发布平台：${platforms.map((item: CreatorPlatformKey) => platformNames[item]).join("、")}`,
            `关键提示词（选填）：${productionSheet?.keyPrompts || "无"}`,
            `人设画像：${JSON.stringify(profile)}`,
            `所选内容模板（SOP）：${JSON.stringify(selectedTemplate)}`,
            `模板结构：${(selectedTemplate.articleStructure || []).join(" / ") || "按模板内容 SOP 执行"}`,
            `表达规则：${(selectedTemplate.expressionRules || []).join("；") || "按模板表达规则执行"}`,
            `禁用表达：${(selectedTemplate.forbiddenExpressions || []).join("、") || "避免绝对化、疗效承诺和夸大表达"}`,
            `必做质检：${(selectedTemplate.requiredQualityChecks || []).join("、") || "按模板质检标准检查"}`,
            "请严格依据内容生产单和所选内容模板为每个平台分别生成简体中文内容草稿。若平台是视频号，输出口播脚本或分镜脚本；其他平台输出可编辑图文草稿。若模板为学术文献解读 SOP，必须先结论后解释，数据保留研究条件与比较对象，不把相关性写成因果，不把亚组探索写成确定结论，不将研究结果直接等同于临床推荐。要求：保持同一人设，适配平台表达；输出 Markdown；结尾保留人工确认提示；避免绝对化疗效、排名、保证类表达。"
          ].join("\n")
        }
      ]
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) throw new Error("AI 未返回内容");

    return NextResponse.json({
      success: true,
      results: parseResults(content),
      warning: "AI 内容需经人工确认后使用"
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: formatApiError(error) }, { status: 500 });
  }
}
