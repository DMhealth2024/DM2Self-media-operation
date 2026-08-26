"use client";

import { useEffect, useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import {
  Archive,
  BarChart3,
  CalendarDays,
  ChevronRight,
  ClipboardCheck,
  Download,
  FileText,
  KanbanSquare,
  LayoutDashboard,
  Plus,
  Search,
  Sparkles,
  X
} from "lucide-react";

type Platform = "公众号" | "小红书" | "视频号" | "抖音";
type PublishPlatform = "公众号" | "小红书" | "知乎" | "视频号";
type ContentType = "医学科普" | "行业资讯" | "案例解读" | "会议预热" | "品牌故事";
type Audience = "医生" | "患者" | "行业客户" | "合作伙伴";
type Goal = "品牌曝光" | "学术影响" | "用户互动" | "业务转化" | "活动引流";
type Priority = "高" | "中" | "低";
type TopicStatus = "灵感池" | "已立项" | "已发布";
type BoardStatus = "制作中" | "发布审核" | "已排期" | "已发布" | "已复盘";
type ReviewStatus = "无需审核" | "待医学审核" | "待合规审核" | "已通过" | "需修改";
type Rating = "超预期" | "达标" | "一般" | "待优化";
type PublishTaskStatus = "待装配" | "待检查" | "待审核" | "待发布" | "发布中" | "已发布" | "发布异常";
type PublishReviewStatus = "待审核" | "已通过" | "已驳回" | "退回修改";
type PublishQualityLevel = "通过" | "警告" | "阻断";
type PublishMode = "自动发布" | "辅助发布" | "手动发布";
type PublishResult = "成功" | "失败" | "待发布";

type Topic = {
  id: string;
  topicCode: string;
  title: string;
  type: ContentType;
  audience: Audience;
  platforms: Platform[];
  goal: Goal;
  source: string;
  keywords: string;
  reference: string;
  priority: Priority;
  status: TopicStatus;
  owner: string;
  plannedPublishAt: string;
  createdAt: string;
};

type TopicDraft = Omit<Topic, "id" | "createdAt">;

type SopStep = {
  name: string;
  role: string;
  owner: string;
  dueDate: string;
  deliverable: string;
  quality: string;
  note: string;
  result: "未开始" | "进行中" | "待质检" | "已完成" | "退回修改";
};

type Content = {
  id: string;
  topicId: string;
  topicCode: string;
  title: string;
  outline: string;
  materialLinks: string;
  type: ContentType;
  audience: Audience;
  platforms: Platform[];
  goal: Goal;
  owner: string;
  collaborators: string;
  deadline: string;
  priority: Priority;
  status: BoardStatus;
  currentStep: string;
  progress: number;
  medicalReview: ReviewStatus;
  complianceReview: ReviewStatus;
  riskTags: string[];
  medicalOpinion: string;
  complianceOpinion: string;
  publishDate: string;
  publishLink: string;
  packageReady: boolean;
  actualPublishTime: string;
  metrics: {
    views: number;
    likes: number;
    saves: number;
    comments: number;
    shares: number;
    followers: number;
    leads: number;
    completionRate: number;
    reach: number;
  };
  rating: Rating;
  review: string;
  sopTemplate: string;
  steps: SopStep[];
};

type Asset = {
  id: string;
  category: string;
  title: string;
  tags: string[];
  preview: string;
  sourceContent: string;
  uses: number;
  favorite: boolean;
};

type PlatformPublishVersion = {
  id: string;
  platform: PublishPlatform;
  title: string;
  summary?: string;
  cover: string;
  body: string;
  source?: string;
  disclaimer?: string;
  images?: string;
  tags?: string;
  firstComment?: string;
  video?: string;
  description?: string;
  topics?: string;
  planTime: string;
  reviewStatus: PublishReviewStatus;
  qualityLevel: PublishQualityLevel;
  qualityMessages: string[];
  publishStatus: PublishTaskStatus;
  publishMode: PublishMode;
  publishLink: string;
  actualPublishTime: string;
  result: PublishResult;
  failureReason: string;
  retryCount: number;
};

type PublishTask = {
  id: string;
  title: string;
  sourceContentId: string;
  sourceAssetId?: string;
  cover: string;
  owner: string;
  status: PublishTaskStatus;
  createdAt: string;
  failureReason: string;
  retryCount: number;
  versions: PlatformPublishVersion[];
};

type PublishRecord = {
  id: string;
  taskId: string;
  taskTitle: string;
  platform: PublishPlatform;
  publishTime: string;
  result: PublishResult;
  link: string;
  failureReason: string;
  retryCount: number;
};

type AiTitleResult = {
  titles: { platform: string; title: string; reason: string }[];
};

type AiOutlineResult = {
  outline: string;
  draft: string;
  riskNotes: string[];
};

type AiMonthlyReviewResult = {
  summary: string;
  suggestions: string[];
  nextActions: string[];
};

type CreatorPlatformKey = "wechat" | "xiaohongshu" | "zhihu" | "shipinhao";

type CreatorProfile = {
  tone: string;
  audience: string;
  styleKeywords: string[];
  structurePreference: string;
  tabooWords: string[];
};

type CreatorProfileHistoryItem = {
  id: string;
  title: string;
  content: string;
  styleKeywords: string[];
  profile: CreatorProfile;
  createdAt: string;
};

type QualityReport = {
  passed: boolean;
  wordCount: number;
  sensitiveWords: string[];
  warnings: string[];
  suggestions: string[];
};

type ContentSopTemplate = {
  id: string;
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
  personaCard: {
    identity: string;
    domain: string;
    values: string;
    tone: string;
    commonExpressions: string;
    forbiddenExpressions: string;
  };
  topicCard: {
    titleRule: string;
    corePointRule: string;
    targetReaderRule: string;
    goalRule: string;
    evidenceRule: string;
    ctaRule: string;
  };
  contentSop: {
    structure: string;
    paragraphTasks: string;
    lengthRequirement: string;
    adaptationRules: string;
    qualityStandards: string;
  };
  platformRequirements: Record<CreatorPlatformKey, string>;
  rules: {
    minLength?: number;
    maxLength?: number;
  };
};

type GeneratedPlatformContent = {
  platform: CreatorPlatformKey;
  title: string;
  markdown: string;
  qualityReport: QualityReport;
};

type ReferenceAsset = {
  id: string;
  name: string;
  type: string;
  size: number;
};

type CreatorProductionSheet = {
  targetReader: string;
  corePoint: string;
  contentType: string;
  platforms: CreatorPlatformKey[];
  keyPrompts: string;
  contentGoal: string;
  evidenceMaterials: string;
  contentBrief: string;
  cta: string;
  referenceNotes: string;
  referenceAssets: ReferenceAsset[];
};

type CreatorGenerationRecord = {
  id: string;
  title: string;
  platforms: CreatorPlatformKey[];
  results: GeneratedPlatformContent[];
  profileSnapshot: CreatorProfile | null;
  createdAt: string;
};

type AiResponse<T> = {
  success: boolean;
  result?: T;
  error?: string;
  warning?: string;
};

type AiSuccessResponse<T> = {
  success: true;
  result: T;
  warning?: string;
};

type SopModuleConfig = {
  purpose: string;
  deliverable: string;
  checklist: string[];
  fields: string[];
  ai: boolean;
  blocks: { title: string; description: string; template: string }[];
  outputTemplate: string;
};

const platforms: Platform[] = ["公众号", "小红书", "视频号", "抖音"];
const contentTypes: ContentType[] = ["医学科普", "行业资讯", "案例解读", "会议预热", "品牌故事"];
const priorities: Priority[] = ["高", "中", "低"];
const topicStatuses: TopicStatus[] = ["灵感池", "已立项", "已发布"];
const boardStatuses: BoardStatus[] = ["制作中", "发布审核", "已排期", "已发布", "已复盘"];
const processFlow = ["选题", "立项", "SOP生产", "医学/合规审核", "发布", "数据复盘", "资产沉淀"];
const sopSteps = ["选题确认", "资料检索", "内容策划", "医学初稿", "编辑优化", "视觉设计 / 视频制作", "医学审核", "合规校验", "发布物料打包", "进入发布排期"];

function normalizeTopicStatus(status: string): TopicStatus {
  if (status === "已立项" || status === "已发布") return status;
  return "灵感池";
}

function makeTopicCode(index: number) {
  return `TOPIC-${String(index + 1).padStart(3, "0")}`;
}

function isTopicCode(value: string) {
  return /^TOPIC-\d{3,}$/.test(value);
}

function makeUniqueTopicCode(topics: Pick<Topic, "topicCode">[]) {
  const used = new Set(topics.map((topic) => topic.topicCode).filter(isTopicCode));
  let index = 0;
  let next = makeTopicCode(index);
  while (used.has(next)) {
    index += 1;
    next = makeTopicCode(index);
  }
  return next;
}

function normalizeTopicCodes(topics: Topic[]) {
  const used = new Set<string>();
  return topics.map((topic, index) => {
    let code = isTopicCode(topic.topicCode) && !used.has(topic.topicCode) ? topic.topicCode : "";
    if (!code) {
      let offset = index;
      code = makeTopicCode(offset);
      while (used.has(code)) {
        offset += 1;
        code = makeTopicCode(offset);
      }
    }
    used.add(code);
    return { ...topic, topicCode: code };
  });
}

function normalizeBoardStatus(status: string): BoardStatus {
  if (status === "待医学审核" || status === "待合规审核") return "发布审核";
  if (status === "灵感池" || status === "待立项") return "制作中";
  if (["制作中", "发布审核", "已排期", "已发布", "已复盘"].includes(status)) return status as BoardStatus;
  return "制作中";
}
const sopModuleDetails: Record<string, SopModuleConfig> = {
  选题确认: {
    purpose: "确认内容主卡、目标人群、平台组合和业务目标，避免低价值选题进入生产。",
    deliverable: "选题确认单、目标人群说明、平台分发建议",
    checklist: ["目标清晰", "人群明确", "平台适配", "风险初筛"],
    fields: ["选题名称", "内容目标", "目标人群", "优先级"],
    ai: false,
    blocks: [
      { title: "确认核心问题", description: "把选题从一句话变成明确问题，确认它解决谁的什么疑问。", template: "核心问题：\n目标人群：\n内容目标：\n预期读者动作：" },
      { title: "平台适配判断", description: "判断是否适合公众号、小红书、视频号或抖音，并明确一次生产多平台分发方式。", template: "主平台：\n分发平台：\n平台差异：\n不适合平台及原因：" },
      { title: "风险初筛", description: "提前标注医学、合规、版权或患者隐私风险。", template: "医学风险：\n合规风险：\n版权/肖像风险：\n需要补充材料：" }
    ],
    outputTemplate: "选题确认结论：\n是否进入生产：\n推荐 SOP 模板：\n下一步负责人："
  },
  资料检索: {
    purpose: "收集可追溯资料，形成资料包并标记可引用边界。",
    deliverable: "资料包链接、文献或指南来源、引用备注",
    checklist: ["来源可追溯", "年份有效", "不编造文献", "标注适用范围"],
    fields: ["资料包链接", "关键词", "参考资料", "备注"],
    ai: true,
    blocks: [
      { title: "检索问题拆解", description: "把内容选题拆成可检索的问题，避免泛泛搜索。", template: "核心问题：\n子问题 1：\n子问题 2：\n子问题 3：\n排除范围：" },
      { title: "关键词与来源范围", description: "确定中英文关键词、资料类型和优先级。", template: "中文关键词：\n英文关键词：\n优先来源：指南 / 共识 / 综述 / 临床研究 / 企业资料\n不使用来源：" },
      { title: "资料摘录卡", description: "记录每条资料的结论、适用范围和可引用原文位置。", template: "资料标题：\n来源链接：\n发表年份：\n关键结论：\n适用范围：\n可引用位置：\n不确定点：" },
      { title: "证据边界说明", description: "明确哪些内容可以写、哪些只能作为背景、哪些需要医学老师确认。", template: "可直接引用：\n仅作背景：\n需医学确认：\n不得使用/原因：" }
    ],
    outputTemplate: "资料包链接：\n检索关键词：\n核心资料清单：\n1. 标题 / 来源 / 年份 / 关键结论\n2. \n证据边界：\n待医学确认问题："
  },
  内容策划: {
    purpose: "确定内容角度、结构、平台版本和关键表达边界。",
    deliverable: "内容策划案、平台标题方向、结构大纲",
    checklist: ["痛点明确", "结构完整", "平台差异", "审核关注点"],
    fields: ["核心观点", "结构大纲", "平台版本", "风险标签"],
    ai: true,
    blocks: [
      { title: "内容角度", description: "确定内容切入方式，是临床痛点、患者问答、会议热点还是案例解读。", template: "切入角度：\n读者痛点：\n核心观点：\n反面误区：" },
      { title: "结构设计", description: "搭建标题、开头、主体、结尾和行动引导。", template: "标题方向：\n开头：\n一级结构：\n结尾行动：" },
      { title: "多平台版本", description: "规划公众号、小红书、视频号、抖音各自表达差异。", template: "公众号版本：\n小红书版本：\n视频号版本：\n抖音版本：" }
    ],
    outputTemplate: "策划案摘要：\n内容结构：\n平台版本：\n审核关注点："
  },
  医学初稿: {
    purpose: "形成医学表达准确、证据边界清晰的初稿。",
    deliverable: "医学初稿、术语说明、证据引用",
    checklist: ["术语准确", "不夸大疗效", "证据充分", "患者友好"],
    fields: ["初稿链接", "术语说明", "证据来源", "待确认问题"],
    ai: true,
    blocks: [
      { title: "初稿正文", description: "根据策划结构撰写正文，保留证据和适用范围。", template: "开头：\n正文段落：\n关键提示：\n结尾：" },
      { title: "术语解释", description: "把专业术语转换成目标人群能理解的表达。", template: "术语：\n专业定义：\n通俗解释：\n不可简化的边界：" },
      { title: "证据引用", description: "把引用资料标注到具体段落。", template: "段落：\n引用资料：\n引用目的：\n需确认点：" }
    ],
    outputTemplate: "初稿链接：\n正文摘要：\n引用清单：\n待医学确认："
  },
  编辑优化: {
    purpose: "提升可读性、标题吸引力和平台表达，同时保持医学边界。",
    deliverable: "编辑稿、标题组、摘要和互动引导",
    checklist: ["表达克制", "逻辑顺畅", "标题合规", "行动引导明确"],
    fields: ["编辑稿链接", "标题组", "摘要", "互动话术"],
    ai: true,
    blocks: [
      { title: "可读性优化", description: "优化段落层级、过渡句、小标题和摘要。", template: "需优化段落：\n优化后表达：\n删减内容：\n保留原因：" },
      { title: "标题组", description: "按不同平台生成标题备选，但不得夸大疗效。", template: "公众号标题：\n小红书标题：\n短视频标题：\n禁用标题/原因：" },
      { title: "互动引导", description: "设计评论区、私信或活动报名引导。", template: "评论引导：\n私信引导：\n转化路径：\n风险提示：" }
    ],
    outputTemplate: "编辑稿链接：\n标题组：\n摘要：\n互动引导："
  },
  "视觉设计 / 视频制作": {
    purpose: "完成封面、配图、长图或视频物料，并处理版权与肖像授权。",
    deliverable: "设计稿、视频文件、封面图、授权记录",
    checklist: ["图片版权", "专家肖像", "患者隐私", "品牌规范"],
    fields: ["设计稿链接", "视频链接", "封面图", "授权记录"],
    ai: false,
    blocks: [
      { title: "视觉需求", description: "明确封面、配图、长图或视频成片规格。", template: "物料类型：\n尺寸规格：\n主视觉：\n品牌元素：" },
      { title: "素材清单", description: "记录图片、视频、专家肖像和授权状态。", template: "素材名称：\n来源：\n授权状态：\n使用位置：" },
      { title: "制作交付", description: "记录设计稿、视频稿、导出文件和待改意见。", template: "设计稿链接：\n视频链接：\n导出文件：\n待修改点：" }
    ],
    outputTemplate: "设计/视频交付链接：\n授权记录：\n待确认视觉问题："
  },
  医学审核: {
    purpose: "由医学角色确认内容准确性、适用范围和证据表达。",
    deliverable: "医学审核意见、修改记录、审核结论",
    checklist: ["医学观点准确", "适应证清晰", "数据来源明确", "修改闭环"],
    fields: ["审核意见", "修改要求", "审核结论", "审核人"],
    ai: false,
    blocks: [
      { title: "审核对象", description: "明确本次审核的文案、设计或视频版本。", template: "审核版本：\n文案链接：\n视觉链接：\n变更说明：" },
      { title: "医学意见", description: "逐条记录医学问题、修改建议和严重程度。", template: "问题位置：\n问题类型：\n修改建议：\n严重程度：" },
      { title: "审核结论", description: "给出通过、需修改或无需审核的结论。", template: "审核结论：\n审核人：\n审核时间：\n复审要求：" }
    ],
    outputTemplate: "医学审核状态：\n审核意见：\n需修改项：\n复审结论："
  },
  合规校验: {
    purpose: "检查广告法、疗效表述、隐私、肖像和平台合规风险。",
    deliverable: "合规校验记录、风险标签、发布限制",
    checklist: ["广告法风险", "疗效承诺", "隐私授权", "平台禁词"],
    fields: ["风险标签", "合规意见", "修改要求", "放行结论"],
    ai: false,
    blocks: [
      { title: "风险标签", description: "标记适应证、疗效表述、患者隐私、专家肖像等风险。", template: "风险标签：\n风险位置：\n风险说明：\n处理建议：" },
      { title: "合规修改", description: "记录替换表述、删减内容和免责声明。", template: "原表述：\n建议表述：\n删减内容：\n免责声明：" },
      { title: "放行记录", description: "确认发布限制、平台差异和最终结论。", template: "放行结论：\n限制条件：\n平台差异：\n审核人：" }
    ],
    outputTemplate: "合规状态：\n风险标签：\n修改记录：\n发布限制："
  },
  发布物料打包: {
    purpose: "把最终文案、视觉、话题、二维码和发布链接打成平台发布包。",
    deliverable: "发布包、平台标题、话题标签、二维码或转化路径",
    checklist: ["物料完整", "标题匹配", "链接可用", "发布时间明确"],
    fields: ["最终文案", "封面图", "话题标签", "转化路径"],
    ai: false,
    blocks: [
      { title: "发布包清单", description: "逐项确认最终文案、封面、配图/视频和二维码。", template: "最终文案：\n封面图：\n配图/视频：\n二维码/转化路径：" },
      { title: "平台配置", description: "填写平台标题、话题标签、摘要和评论引导。", template: "平台：\n标题：\n话题标签：\n评论区引导：" },
      { title: "发布前检查", description: "检查链接、排版、授权和审核状态。", template: "链接可用：\n排版确认：\n授权确认：\n审核状态：" }
    ],
    outputTemplate: "发布包链接：\n平台配置：\n发布前待确认："
  },
  进入发布排期: {
    purpose: "确认审核已通过并进入发布日历，安排发布人与发布时间。",
    deliverable: "排期记录、发布责任人、发布前检查单",
    checklist: ["医学已通过", "合规已通过", "排期无冲突", "发布人明确"],
    fields: ["发布日期", "发布平台", "发布人", "发布前确认"],
    ai: false,
    blocks: [
      { title: "排期确认", description: "确认发布时间、发布人和平台优先级。", template: "发布日期：\n发布时间：\n发布平台：\n发布人：" },
      { title: "审核门禁", description: "确认医学审核和合规审核均已通过。", template: "医学审核状态：\n合规审核状态：\n未通过原因：\n处理人：" },
      { title: "发布提醒", description: "记录发布前提醒、复盘时间和数据回收时间。", template: "发布提醒：\n数据回收时间：\n复盘负责人：\n备注：" }
    ],
    outputTemplate: "排期结论：\n发布时间：\n发布责任人：\n数据复盘时间："
  }
};
const platformColors: Record<Platform, string> = {
  公众号: "#17352f",
  小红书: "#b65a4b",
  视频号: "#667f55",
  抖音: "#5d6773"
};
const publishPlatforms: PublishPlatform[] = ["公众号", "小红书", "知乎", "视频号"];
const publishStatuses: PublishTaskStatus[] = ["待装配", "待审核", "待发布", "发布中", "已发布", "发布异常"];
const publishPlatformColors: Record<PublishPlatform, string> = {
  公众号: "#17352f",
  小红书: "#b65a4b",
  知乎: "#2f6f9f",
  视频号: "#667f55"
};

const defaultTopicDraft = (): TopicDraft => ({
  topicCode: "",
  title: "",
  type: "医学科普",
  audience: "医生",
  platforms: ["公众号"],
  goal: "学术影响",
  source: "运营新增",
  keywords: "",
  reference: "",
  priority: "中",
  status: "灵感池",
  owner: "林舟",
  plannedPublishAt: "2026-08-30 10:00"
});

const sopTemplates = [
  { name: "医学科普图文 SOP", role: "运营主责 / 医学审核", days: "5 天", medical: "必需", compliance: "必需", deliverable: "科普长图文、参考文献、审核记录" },
  { name: "行业资讯解读 SOP", role: "内容编辑 / 运营复核", days: "3 天", medical: "视内容而定", compliance: "必需", deliverable: "资讯解读稿、观点摘录、标题组" },
  { name: "会议活动传播 SOP", role: "活动运营 / 设计支持", days: "4 天", medical: "必需", compliance: "必需", deliverable: "预热视频、海报、日程推文、话题标签" },
  { name: "品牌案例内容 SOP", role: "品牌运营 / 医学顾问", days: "6 天", medical: "必需", compliance: "必需", deliverable: "案例故事线、图片授权、发布包" }
];
void sopModuleDetails;
void sopTemplates;

const creatorPlatforms: { key: CreatorPlatformKey; name: string; hint: string }[] = [
  { key: "wechat", name: "公众号", hint: "长文结构、专业可信、适合深度表达" },
  { key: "xiaohongshu", name: "小红书", hint: "标题强钩子、分点清晰、适合收藏转发" },
  { key: "zhihu", name: "知乎", hint: "问题导向、逻辑推演、适合观点沉淀" },
  { key: "shipinhao", name: "视频号", hint: "口播脚本、节奏清楚、适合视频表达" }
];

const defaultCreatorProfile: CreatorProfile = {
  tone: "专业、克制、带有个人经验判断",
  audience: "关注专业成长、内容运营和行业洞察的读者",
  styleKeywords: ["结构清晰", "观点先行", "案例支撑", "结尾给行动建议"],
  structurePreference: "开头提出问题，中段拆解原因和方法，结尾总结可执行建议。",
  tabooWords: ["绝对", "保证", "最强"]
};

const defaultProductionSheet: CreatorProductionSheet = {
  targetReader: "关注个人成长、内容运营和行业洞察的中文读者",
  corePoint: "一次专业观点不能简单复制到多个平台，而要围绕同一核心做平台化重构。",
  contentType: "经验方法",
  platforms: ["wechat", "xiaohongshu"],
  keyPrompts: "观点先行；结构清晰；给出具体步骤；避免夸张承诺；结尾给行动建议",
  contentGoal: "提升专业信任并引导读者收藏关注",
  evidenceMaterials: "个人经验、平台运营观察、内容复用流程",
  contentBrief: "核心观点：一次专业观点不能简单复制到多个平台，而要围绕同一核心做平台化重构。\n证据素材：个人经验、平台运营观察、内容复用流程\n关键提示词（选填）：观点先行；结构清晰；给出具体步骤；避免夸张承诺；结尾给行动建议",
  cta: "收藏这套流程，评论区留下你最常分发的平台",
  referenceNotes: "可补充图片、PDF、PPT、Word、Excel 等资料的要点摘要、引用边界和必须保留的信息。",
  referenceAssets: []
};

const defaultContentSopTemplates: ContentSopTemplate[] = [
  {
    id: "sop-literature",
    name: "学术文献解读 SOP｜临床研究与医学前沿",
    category: "文献解读 / 医学前沿",
    version: "v1.0",
    scope: "临床研究、真实世界研究、诊断性能研究、医学前沿论文",
    defaultPlatforms: ["公众号", "小红书", "医学信息卡", "视频号"],
    defaultAudience: "临床医生、病理科、科研人员、医药从业者",
    articleStructure: ["一句话结论", "临床问题与研究背景", "研究设计", "核心结果", "临床与科研意义", "局限与边界", "行动启示", "文献来源与免责声明"],
    expressionRules: ["先结论，后解释", "数据必须保留研究条件与比较对象", "不把相关性写成因果", "不把亚组探索写成确定结论", "不将研究结果直接等同于临床推荐", "不能从原文确认的信息标注“待核实”"],
    forbiddenExpressions: ["治愈", "最佳", "突破性疗法", "显著改善", "患者均可获益", "可替代标准治疗", "建议所有患者立即使用"],
    requiredQualityChecks: ["研究类型", "样本量", "终点", "核心数据", "随访时间", "不良事件", "局限性", "文献来源", "合规提示"],
    personaCard: {
      identity: "医学文献解读者 / 临床研究观察者",
      domain: "临床研究、真实世界研究、诊断性能研究、医学前沿论文",
      values: "准确、审慎、尊重证据边界，不夸大研究结论。",
      tone: "专业克制，先给结论，再解释背景和限制。",
      commonExpressions: "研究提示、在该研究条件下、需要注意的是、仍需进一步验证。",
      forbiddenExpressions: "治愈、最佳、突破性疗法、患者均可获益、可替代标准治疗。"
    },
    topicCard: {
      titleRule: "标题体现研究对象、问题或关键发现，不夸大临床价值。",
      corePointRule: "先输出一句话结论，再展开研究条件和证据边界。",
      targetReaderRule: "面向临床医生、病理科、科研人员和医药从业者。",
      goalRule: "帮助读者快速理解论文价值、限制和行动启示。",
      evidenceRule: "保留研究类型、样本量、终点、核心数据、随访时间和文献来源。",
      ctaRule: "引导收藏、转发给同事或留言讨论研究边界。"
    },
    contentSop: {
      structure: "一句话结论 -> 临床问题与研究背景 -> 研究设计 -> 核心结果 -> 临床与科研意义 -> 局限与边界 -> 行动启示 -> 文献来源与免责声明",
      paragraphTasks: "每段对应一个研究解读任务，数据必须说明条件、对象和比较基准。",
      lengthRequirement: "公众号 1200-2200 字；小红书 500-900 字；医学信息卡 6-8 条要点；视频号 60-120 秒脚本。",
      adaptationRules: "公众号保留完整研究逻辑，小红书做结论卡片，医学信息卡做结构化摘要，视频号做口播讲解。",
      qualityStandards: "研究类型、样本量、终点、核心数据、随访时间、不良事件、局限性、文献来源、合规提示均需检查。"
    },
    platformRequirements: {
      wechat: "完整文献解读长文，保留研究设计、数据和局限。",
      xiaohongshu: "输出结论卡片和关键数据，避免夸大治疗价值。",
      zhihu: "围绕一个临床或科研问题展开论证，强调证据边界。",
      shipinhao: "输出文献解读口播脚本，含开场结论、研究亮点和局限提醒。"
    },
    rules: { minLength: 500, maxLength: 2200 }
  },
  {
    id: "sop-method",
    name: "个人观点方法论 SOP",
    category: "个人 IP / 方法论",
    personaCard: {
      identity: "专业内容创作者 / 经验型顾问",
      domain: "内容运营、个人成长、行业观察",
      values: "真实、清晰、可执行，不制造焦虑。",
      tone: "专业克制，温和直接。",
      commonExpressions: "我的判断是、可以先从三个问题看、下一步建议。",
      forbiddenExpressions: "绝对、保证、最强、唯一正确。"
    },
    topicCard: {
      titleRule: "标题需要有明确问题或收益，不做夸张承诺。",
      corePointRule: "先给核心判断，再解释为什么。",
      targetReaderRule: "面向正在实践的创作者或运营者。",
      goalRule: "帮助读者理解方法并产生保存/关注动作。",
      evidenceRule: "使用个人经验、观察案例、流程拆解作为证据。",
      ctaRule: "结尾引导收藏、评论或私信获取清单。"
    },
    contentSop: {
      structure: "问题引入 -> 核心观点 -> 三段拆解 -> 操作步骤 -> 结尾 CTA",
      paragraphTasks: "每段只完成一个任务：提出痛点、解释原因、给出方法、提醒边界。",
      lengthRequirement: "公众号 900-1600 字；小红书 300-700 字；知乎 800-1500 字；视频号 60-90 秒脚本。",
      adaptationRules: "公众号重结构，小红书重清单，知乎重论证，视频号重口播节奏。",
      qualityStandards: "观点明确、步骤可执行、没有绝对化表达、结尾有行动引导。"
    },
    platformRequirements: {
      wechat: "使用二级标题和分段论述，保留完整逻辑链。",
      xiaohongshu: "开头 3 秒给痛点，正文清单化，结尾加话题标签建议。",
      zhihu: "用问题式开头，强化论点、论据和反例边界。",
      shipinhao: "输出口播脚本，包含开场钩子、三段讲述和结尾引导。"
    },
    rules: { minLength: 300, maxLength: 1800 }
  },
  {
    id: "sop-knowledge",
    name: "知识科普 SOP",
    category: "知识解释 / 科普",
    personaCard: { identity: "知识型讲解者", domain: "专业知识转译、科普表达", values: "准确、通俗、边界清楚。", tone: "耐心、清楚、少术语。", commonExpressions: "可以这样理解、简单说、这里要注意。", forbiddenExpressions: "包治、立刻见效、百分百。" },
    topicCard: { titleRule: "标题聚焦一个具体问题。", corePointRule: "先解释概念，再讲使用场景。", targetReaderRule: "面向非专业但有兴趣的读者。", goalRule: "降低理解门槛，提升信任和收藏。", evidenceRule: "使用定义、公开资料、常见误区、类比说明。", ctaRule: "引导收藏或留言提问。" },
    contentSop: { structure: "概念解释 -> 常见误区 -> 使用场景 -> 判断清单 -> 总结", paragraphTasks: "每段用短句解释一个知识点，避免堆砌术语。", lengthRequirement: "公众号 800-1400 字；小红书 300-600 字；知乎 700-1300 字；视频号 45-75 秒脚本。", adaptationRules: "公众号保留解释深度，小红书做卡片清单，知乎补充推理，视频号做通俗口播。", qualityStandards: "概念准确、术语可理解、证据有边界、没有夸大效果。" },
    platformRequirements: { wechat: "适合做完整科普文章。", xiaohongshu: "适合做误区清单或判断表。", zhihu: "适合回答一个具体为什么。", shipinhao: "适合用生活类比讲清楚一个知识点。" },
    rules: { minLength: 300, maxLength: 1400 }
  },
  {
    id: "sop-case",
    name: "案例故事 SOP",
    category: "故事 / 案例",
    personaCard: { identity: "观察型讲述者", domain: "人物故事、场景洞察、经验复盘", values: "尊重事实、保护隐私、从故事提炼方法。", tone: "有画面感、克制、有共情。", commonExpressions: "有个细节很关键、后来我意识到、这个场景说明。", forbiddenExpressions: "真实姓名、未经授权细节、贬损标签。" },
    topicCard: { titleRule: "标题突出冲突或转折。", corePointRule: "从故事中提炼一个可复用观点。", targetReaderRule: "面向有相似处境或兴趣的读者。", goalRule: "让读者共鸣并理解方法。", evidenceRule: "使用匿名场景、行为细节、结果变化。", ctaRule: "引导读者分享类似经历。" },
    contentSop: { structure: "场景开头 -> 冲突展开 -> 关键转折 -> 方法提炼 -> 读者行动", paragraphTasks: "先讲事实，再讲观察，最后讲启发。", lengthRequirement: "公众号 900-1500 字；小红书 350-800 字；知乎 800-1400 字；视频号 60-120 秒脚本。", adaptationRules: "公众号重叙事完整，小红书重情绪共鸣，知乎重复盘结论，视频号重镜头感。", qualityStandards: "隐私已处理、观点不悬浮、故事服务结论、结尾有互动。" },
    platformRequirements: { wechat: "完整故事线和复盘。", xiaohongshu: "强调共鸣、短段落和收藏点。", zhihu: "从案例回答一个具体问题。", shipinhao: "输出分镜/口播脚本，标注停顿和转折。" },
    rules: { minLength: 350, maxLength: 1500 }
  },
  {
    id: "sop-campaign",
    name: "活动 / 产品传播 SOP",
    category: "传播 / 转化",
    personaCard: { identity: "专业推荐者 / 活动主理人", domain: "产品价值、活动传播、用户转化", values: "真实说明价值，不夸大结果。", tone: "清晰、有重点、行动导向。", commonExpressions: "适合这类人、你会得到、报名/了解前先看。", forbiddenExpressions: "限时暴富、保证有效、错过后悔。" },
    topicCard: { titleRule: "标题说明对象和明确价值。", corePointRule: "围绕一个核心卖点展开。", targetReaderRule: "明确适合和不适合的人群。", goalRule: "引导报名、咨询、下载或私信。", evidenceRule: "使用活动亮点、产品功能、用户场景、FAQ。", ctaRule: "给出清晰转化路径。" },
    contentSop: { structure: "目标人群 -> 痛点 -> 方案/活动价值 -> 适合人群 -> CTA", paragraphTasks: "每段对应一个决策问题，减少空泛宣传。", lengthRequirement: "公众号 800-1300 字；小红书 300-650 字；知乎 700-1200 字；视频号 45-90 秒脚本。", adaptationRules: "公众号讲完整价值，小红书讲场景和利益点，知乎回答是否值得，视频号讲行动路径。", qualityStandards: "卖点具体、转化路径清楚、无虚假承诺、风险边界清楚。" },
    platformRequirements: { wechat: "适合活动说明和长图文。", xiaohongshu: "适合清单式卖点和适合人群。", zhihu: "适合解释选择理由和适用边界。", shipinhao: "适合口播介绍和行动引导。" },
    rules: { minLength: 300, maxLength: 1300 }
  }
];

const creatorSensitiveWords = ["最强", "保证", "治愈", "第一", "绝对"];

function creatorPlatformName(platform: CreatorPlatformKey) {
  return creatorPlatforms.find((item) => item.key === platform)?.name ?? platform;
}

function creatorPlatformToPublishPlatform(platform: CreatorPlatformKey): PublishPlatform | null {
  if (platform === "wechat") return "公众号";
  if (platform === "xiaohongshu") return "小红书";
  if (platform === "zhihu") return "知乎";
  if (platform === "shipinhao") return "视频号";
  return null;
}

function textFromRichContent(value: string) {
  return value
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_`~\-[\]]/g, " ")
    .replace(/\s+/g, "")
    .trim();
}

function runCreatorQualityCheck(content: string, template?: ContentSopTemplate): QualityReport {
  const plainText = textFromRichContent(content);
  const wordCount = plainText.length;
  const sensitiveWords = creatorSensitiveWords.filter((word) => content.includes(word));
  const warnings: string[] = [];
  const suggestions: string[] = [];

  if (template?.rules.minLength && wordCount < template.rules.minLength) {
    warnings.push(`当前字数 ${wordCount}，低于所选内容模板建议下限 ${template.rules.minLength}`);
  }
  if (template?.rules.maxLength && wordCount > template.rules.maxLength) {
    warnings.push(`当前字数 ${wordCount}，高于所选内容模板建议上限 ${template.rules.maxLength}`);
  }
  if (sensitiveWords.length > 0) {
    warnings.push(`发现敏感表达：${sensitiveWords.join("、")}`);
    suggestions.push("建议替换绝对化、疗效承诺或排名类表达。");
  }
  if (!/(关注|评论|收藏|转发|私信|欢迎|下一步|行动)/.test(content)) {
    suggestions.push("建议补充结尾 CTA，例如收藏、评论、私信或关注引导。");
  }
  if (content.trim().length < 20) {
    warnings.push("内容过短，无法完成有效质检。");
  }

  return {
    passed: warnings.length === 0,
    wordCount,
    sensitiveWords,
    warnings,
    suggestions
  };
}

function formatFileSize(size: number) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
}

function splitLines(value: string) {
  return value.split(/\n/).map((item) => item.trim()).filter(Boolean);
}

function joinLines(value: string[]) {
  return value.join("\n");
}

function normalizeContentSopTemplate(template: ContentSopTemplate): ContentSopTemplate {
  return {
    ...template,
    version: template.version || "v1.0",
    scope: template.scope || template.category || "通用内容生产",
    defaultPlatforms: template.defaultPlatforms?.length ? template.defaultPlatforms : ["公众号", "小红书", "知乎", "视频号"],
    defaultAudience: template.defaultAudience || "内容创作者、运营人员、行业读者",
    articleStructure: template.articleStructure?.length ? template.articleStructure : splitLines(template.contentSop.structure.replaceAll(" -> ", "\n")),
    expressionRules: template.expressionRules?.length ? template.expressionRules : [template.contentSop.adaptationRules],
    forbiddenExpressions: template.forbiddenExpressions?.length ? template.forbiddenExpressions : splitLines(template.personaCard.forbiddenExpressions.replaceAll("、", "\n")),
    requiredQualityChecks: template.requiredQualityChecks?.length ? template.requiredQualityChecks : splitLines(template.contentSop.qualityStandards.replaceAll("、", "\n"))
  };
}

function makeLocalId(prefix: string) {
  return `${prefix}-${Date.now()}`;
}

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

function nowInputDateTime() {
  return new Date().toISOString().slice(0, 16).replace("T", " ");
}

function nowZhDate() {
  return new Date().toLocaleDateString("zh-CN");
}

function nowZhDateTime() {
  return new Date().toLocaleString("zh-CN");
}

function aggregatePublishStatus(versions: PlatformPublishVersion[]): PublishTaskStatus {
  if (versions.some((item) => item.publishStatus === "发布异常")) return "发布异常";
  if (versions.length > 0 && versions.every((item) => item.publishStatus === "已发布")) return "已发布";
  if (versions.some((item) => item.publishStatus === "发布中")) return "发布中";
  if (versions.some((item) => item.publishStatus === "待发布")) return "待发布";
  if (versions.some((item) => item.publishStatus === "待审核")) return "待审核";
  return "待装配";
}

function normalizePublishStatus(status: PublishTaskStatus): PublishTaskStatus {
  return status === "待检查" ? "待审核" : status;
}

function runPublishQuality(version: PlatformPublishVersion): Pick<PlatformPublishVersion, "qualityLevel" | "qualityMessages"> {
  const blocking: string[] = [];
  const warnings: string[] = [];
  const riskWords = ["治愈", "最佳", "第一", "保证", "绝对"];
  if (!version.title.trim()) blocking.push("缺少标题");
  if (version.title.length > (version.platform === "小红书" ? 28 : 64)) warnings.push("标题可能过长");
  if (!version.cover.trim()) blocking.push("缺少封面");
  if (!version.planTime.trim()) blocking.push("缺少发布时间");
  if (riskWords.some((word) => `${version.title}${version.body}`.includes(word))) blocking.push("包含高风险词");
  if (version.platform === "公众号") {
    if (!version.body.trim() || !version.summary?.trim()) blocking.push("公众号正文或摘要不完整");
    if (!version.source?.trim()) warnings.push("建议补充文献来源");
    if (!version.disclaimer?.trim()) blocking.push("缺少医疗免责声明");
  }
  if (version.platform === "小红书") {
    if (!version.body.trim() || !version.images?.trim()) blocking.push("小红书正文或图片不完整");
    if (!version.tags?.trim()) warnings.push("建议补充标签");
  }
  if (version.platform === "知乎") {
    if (!version.body.trim()) blocking.push("知乎正文不完整");
    if (!version.source?.trim()) warnings.push("建议补充观点来源或参考资料");
    if (!version.disclaimer?.trim()) blocking.push("缺少医疗免责声明");
    if (!version.tags?.trim()) warnings.push("建议补充知乎话题");
  }
  if (version.platform === "视频号") {
    if (!version.video?.trim()) blocking.push("缺少视频素材");
    if (!version.description?.trim()) warnings.push("建议补充简介");
  }
  if (blocking.length > 0) return { qualityLevel: "阻断", qualityMessages: blocking };
  if (warnings.length > 0) return { qualityLevel: "警告", qualityMessages: warnings };
  return { qualityLevel: "通过", qualityMessages: ["发布前质检通过"] };
}

function makePublishRecord(task: PublishTask, version: PlatformPublishVersion): PublishRecord {
  return {
    id: `record-${task.id}-${version.platform}-${version.retryCount}`,
    taskId: task.id,
    taskTitle: task.title,
    platform: version.platform,
    publishTime: version.actualPublishTime || nowInputDateTime(),
    result: version.result,
    link: version.publishLink,
    failureReason: version.failureReason,
    retryCount: version.retryCount
  };
}

const MockPublishAdapter = {
  publish(task: PublishTask, version: PlatformPublishVersion): PlatformPublishVersion {
    const willFail = version.title.includes("失败") || version.failureReason.includes("素材格式异常");
    if (willFail && version.retryCount < 1) {
      return { ...version, publishStatus: "发布异常", result: "失败", failureReason: "Mock 发布失败：平台返回素材格式异常", retryCount: version.retryCount + 1 };
    }
    return {
      ...version,
      publishStatus: "已发布",
      result: "成功",
      failureReason: "",
      actualPublishTime: nowInputDateTime(),
      publishLink: version.publishLink || `https://mock.publish/${task.id}/${encodeURIComponent(version.platform)}`
    };
  }
};

const makeSteps = (offset: number): SopStep[] =>
  sopSteps.map((name, index) => ({
    name,
    role: ["运营", "医学", "运营", "医学", "运营", "设计", "医学", "审核", "运营", "运营"][index],
    owner: ["林舟", "周医生", "陈敏", "周医生", "林舟", "何珊", "王老师", "法务赵", "陈敏", "林舟"][index],
    dueDate: `2026-08-${String(18 + ((index + offset) % 12)).padStart(2, "0")}`,
    deliverable: index < 3 ? "资料包 / 提纲链接" : index < 6 ? "文案或设计稿链接" : "审核意见与发布包链接",
    quality: ["来源可追溯", "术语准确", "结构清晰", "证据充分", "表达克制", "版权清晰", "医学观点准确", "风险措辞合规", "物料完整", "排期信息完整"][index],
    note: index % 3 === 0 ? "需标注文献来源与适用范围。" : "按模板推进。",
    result: index < offset ? "已完成" : index === offset ? "进行中" : "未开始"
  }));

const seedTopics: Topic[] = [
  ["t1", "NGS 检测如何帮助肺癌患者寻找靶向治疗机会", "医学科普", "患者", ["公众号", "小红书"], "用户互动", "门诊高频问题", "NGS,肺癌,靶向治疗", "https://example.com/ngs-lung", "高", "已立项", "林舟", "2026-08-28 10:00", "2026-08-01"],
  ["t2", "病理送检前医生最关心的 5 个质量控制点", "医学科普", "医生", ["公众号"], "学术影响", "病理科访谈", "病理,送检,质控", "https://example.com/pathology-qc", "高", "已立项", "周医生", "2026-08-27 09:30", "2026-08-02"],
  ["t3", "肿瘤精准医学大会会前传播选题池", "会议预热", "行业客户", ["视频号", "抖音"], "活动引流", "会议日程", "精准医学,会议,专家", "https://example.com/conference", "中", "已立项", "陈敏", "2026-08-29 15:00", "2026-08-03"],
  ["t4", "ctDNA 与组织样本检测结果不一致怎么办", "案例解读", "医生", ["公众号", "视频号"], "学术影响", "医学顾问建议", "ctDNA,组织样本,一致性", "https://example.com/ctdna", "高", "已立项", "周医生", "2026-08-30 11:00", "2026-08-04"],
  ["t5", "一张图读懂肿瘤基因检测报告", "医学科普", "患者", ["小红书", "公众号"], "品牌曝光", "客服问题归纳", "检测报告,基因突变,科普", "https://example.com/report", "中", "已发布", "何珊", "2026-08-21 19:30", "2026-08-05"],
  ["t6", "MRD 动态监测在围术期管理中的价值", "行业资讯", "医生", ["公众号"], "学术影响", "文献追踪", "MRD,围术期,动态监测", "https://example.com/mrd", "高", "已发布", "王老师", "2026-08-18 08:30", "2026-08-06"],
  ["t7", "多学科会诊中的分子病理角色", "品牌故事", "合作伙伴", ["视频号"], "品牌曝光", "客户案例", "MDT,分子病理,协作", "https://example.com/mdt", "中", "灵感池", "陈敏", "2026-09-03 14:00", "2026-08-07"],
  ["t8", "HER2 低表达乳腺癌检测要点", "医学科普", "医生", ["公众号", "小红书"], "学术影响", "专家直播回放", "HER2,乳腺癌,检测", "https://example.com/her2", "高", "已立项", "周医生", "2026-08-31 10:00", "2026-08-08"],
  ["t9", "从会议热点看实体瘤检测新趋势", "行业资讯", "行业客户", ["公众号", "抖音"], "品牌曝光", "会议资料", "实体瘤,检测趋势,会议热点", "https://example.com/trend", "中", "已立项", "林舟", "2026-09-01 16:00", "2026-08-09"],
  ["t10", "患者为什么需要保留原始病理切片", "医学科普", "患者", ["小红书"], "用户互动", "患者咨询", "病理切片,复诊,样本", "https://example.com/slides", "低", "灵感池", "何珊", "2026-09-04 20:00", "2026-08-10"],
  ["t11", "专家圆桌：NGS 报告如何服务临床决策", "会议预热", "医生", ["视频号", "公众号"], "活动引流", "线上沙龙", "专家圆桌,NGS,临床决策", "https://example.com/roundtable", "高", "已立项", "陈敏", "2026-09-02 19:00", "2026-08-11"],
  ["t12", "合规视角下的检测产品科普边界", "行业资讯", "行业客户", ["公众号"], "品牌曝光", "合规培训", "合规,广告法,科普边界", "https://example.com/compliance", "中", "灵感池", "法务赵", "2026-09-05 09:00", "2026-08-12"]
].map(([id, title, type, audience, platformsValue, goal, source, keywords, reference, priority, status, owner, plannedPublishAt, createdAt], index) => ({
  id: id as string,
  topicCode: makeTopicCode(index),
  title: title as string,
  type: type as ContentType,
  audience: audience as Audience,
  platforms: platformsValue as Platform[],
  goal: goal as Goal,
  source: source as string,
  keywords: keywords as string,
  reference: reference as string,
  priority: priority as Priority,
  status: status as TopicStatus,
  owner: owner as string,
  plannedPublishAt: plannedPublishAt as string,
  createdAt: createdAt as string
}));

const seedContents: Content[] = seedTopics
  .filter((topic) => topic.status !== "灵感池")
  .map((topic, index) => {
    const statuses: BoardStatus[] = ["制作中", "发布审核", "发布审核", "已排期", "已发布", "已复盘", "制作中", "已发布", "已排期"];
    const progress = [34, 70, 82, 92, 100, 100, 45, 100, 90][index] ?? 30;
    const status = statuses[index] ?? "制作中";
    const published = status === "已发布" || status === "已复盘";
    return {
      id: `c${index + 1}`,
      topicId: topic.id,
      topicCode: topic.topicCode,
      title: topic.title,
      outline: "痛点引入；临床或场景解释；检测价值；注意事项；行动建议。",
      materialLinks: topic.reference,
      type: topic.type,
      audience: topic.audience,
      platforms: topic.platforms,
      goal: topic.goal,
      owner: topic.owner,
      collaborators: index % 2 === 0 ? "医学顾问、设计" : "运营、审核",
      deadline: `2026-08-${String(21 + index).padStart(2, "0")}`,
      priority: topic.priority,
      status,
      currentStep: sopSteps[Math.min(Math.floor(progress / 10), sopSteps.length - 1)],
      progress,
      medicalReview: progress >= 75 ? "已通过" : progress >= 60 ? "待医学审核" : "无需审核",
      complianceReview: progress >= 85 ? "已通过" : progress >= 75 ? "待合规审核" : "无需审核",
      riskTags: index % 3 === 0 ? ["疗效表述", "数据来源"] : index % 3 === 1 ? ["患者隐私", "专家肖像"] : ["广告法风险"],
      medicalOpinion: progress >= 75 ? "医学表述基本准确，建议保留适用范围说明。" : "等待医学老师审核。",
      complianceOpinion: progress >= 85 ? "合规风险可控，发布前复核引导话术。" : "需检查疗效承诺、患者隐私与图片版权。",
      publishDate: topic.plannedPublishAt.slice(0, 10),
      publishLink: published ? `https://example.com/content/${index + 1}` : "",
      packageReady: progress >= 90,
      actualPublishTime: published ? `2026-08-${String(16 + index).padStart(2, "0")} 10:30` : "",
      metrics: {
        views: published ? 6800 + index * 1350 : 0,
        likes: published ? 210 + index * 38 : 0,
        saves: published ? 140 + index * 44 : 0,
        comments: published ? 36 + index * 9 : 0,
        shares: published ? 58 + index * 13 : 0,
        followers: published ? 24 + index * 7 : 0,
        leads: published ? 5 + index * 2 : 0,
        completionRate: published ? 58 + index * 4 : 0,
        reach: published ? 9800 + index * 1700 : 0
      },
      rating: index % 4 === 0 ? "超预期" : index % 4 === 1 ? "达标" : index % 4 === 2 ? "一般" : "待优化",
      review: published ? "临床痛点切入有效，建议沉淀为系列化标题模板。" : "待发布后补充复盘。",
      sopTemplate: topic.type === "会议预热" ? "会议活动传播 SOP" : topic.type === "品牌故事" ? "品牌案例内容 SOP" : topic.type === "行业资讯" ? "行业资讯解读 SOP" : "医学科普图文 SOP",
      steps: makeSteps(Math.min(Math.floor(progress / 12), 9))
    };
  });

const seedAssets: Asset[] = [
  { id: "a1", category: "高表现选题", title: "临床痛点 + 实操清单", tags: ["NGS", "医生"], preview: "用真实门诊问题开场，输出检查清单。", sourceContent: "病理送检前医生最关心的 5 个质量控制点", uses: 8, favorite: true },
  { id: "a2", category: "标题模板", title: "一张图读懂 XX 报告", tags: ["科普", "患者"], preview: "适合检测报告、流程解释、结果解读。", sourceContent: "一张图读懂肿瘤基因检测报告", uses: 12, favorite: true },
  { id: "a3", category: "医学资料", title: "肿瘤精准医学基础资料包", tags: ["精准医学", "资料"], preview: "包含术语解释、常见问答、参考文献入口。", sourceContent: "NGS 检测如何帮助肺癌患者寻找靶向治疗机会", uses: 5, favorite: false },
  { id: "a4", category: "合规案例", title: "疗效表述红线示例", tags: ["合规", "广告法"], preview: "避免承诺治愈、夸大预测和绝对化措辞。", sourceContent: "合规视角下的检测产品科普边界", uses: 6, favorite: true }
];

function makePublishVersion(platform: PublishPlatform, title: string, date: string, status: PublishTaskStatus, overrides: Partial<PlatformPublishVersion> = {}): PlatformPublishVersion {
  const reviewStatus: PublishReviewStatus = status === "待审核" ? "待审核" : status === "发布异常" ? "已通过" : status === "已发布" || status === "待发布" ? "已通过" : "待审核";
  const qualityLevel: PublishQualityLevel = status === "待装配" ? "警告" : "通过";
  const result: PublishResult = status === "已发布" ? "成功" : status === "发布异常" ? "失败" : "待发布";
  const base = {
    id: `${platform}-${title}`,
    platform,
    title: platform === "小红书" ? `${title}｜保存版` : title,
    cover: "封面图：https://example.com/cover.jpg",
    body: `围绕「${title}」整理发布版本，包含核心观点、证据边界和行动建议。`,
    planTime: `${date} ${platform === "视频号" ? "19:30" : "10:00"}`,
    reviewStatus,
    qualityLevel,
    qualityMessages: status === "待装配" ? ["请补充平台素材和发布时间"] : ["发布前质检通过"],
    publishStatus: status,
    publishMode: "自动发布" as PublishMode,
    publishLink: status === "已发布" ? `https://example.com/${platform}/${encodeURIComponent(title)}` : "",
    actualPublishTime: status === "已发布" ? `${date} 10:12` : "",
    result,
    failureReason: status === "发布异常" ? "Mock 发布失败：平台返回素材格式异常" : "",
    retryCount: status === "发布异常" ? 1 : 0
  };
  if (platform === "公众号") {
    return { ...base, summary: "面向专业读者的结构化摘要", source: "公开文献与内部资料", disclaimer: "本文仅用于医学科普，不构成诊疗建议。", ...overrides };
  }
  if (platform === "小红书") {
    return { ...base, images: "配图 1、配图 2", tags: "#精准医学 #NGS #病理送检", firstComment: "你最关注哪个检测问题？", ...overrides };
  }
  if (platform === "知乎") {
    return { ...base, source: "公开资料与专业经验", disclaimer: "本文仅作知识分享，不构成诊疗建议。", tags: "精准医学、NGS、内容运营", ...overrides };
  }
  return { ...base, video: "视频文件：https://example.com/video.mp4", description: "一分钟讲清核心要点", topics: "#医学科普 #肿瘤精准医学", ...overrides };
}

const seedPublishTasks: PublishTask[] = [
  { id: "pub-001", title: "NGS 检测如何帮助肺癌患者寻找靶向治疗机会", sourceContentId: "c1", cover: "肺癌 NGS 科普封面", owner: "林舟", status: "待审核", createdAt: "2026-08-20", failureReason: "", retryCount: 0, versions: [makePublishVersion("公众号", "NGS 检测如何帮助肺癌患者寻找靶向治疗机会", "2026-08-28", "待审核"), makePublishVersion("小红书", "NGS 检测如何帮助肺癌患者寻找靶向治疗机会", "2026-08-28", "待审核"), makePublishVersion("知乎", "NGS 检测如何帮助肺癌患者寻找靶向治疗机会", "2026-08-28", "待审核")] },
  { id: "pub-002", title: "病理送检前医生最关心的 5 个质量控制点", sourceContentId: "c2", cover: "病理送检清单封面", owner: "周医生", status: "待发布", createdAt: "2026-08-21", failureReason: "", retryCount: 0, versions: [makePublishVersion("公众号", "病理送检前医生最关心的 5 个质量控制点", "2026-08-27", "待发布"), makePublishVersion("视频号", "病理送检前医生最关心的 5 个质量控制点", "2026-08-27", "待发布")] },
  { id: "pub-003", title: "肿瘤精准医学大会会前传播选题池", sourceContentId: "c3", cover: "会议预热封面", owner: "陈敏", status: "待审核", createdAt: "2026-08-22", failureReason: "", retryCount: 0, versions: [makePublishVersion("小红书", "肿瘤精准医学大会会前传播选题池", "2026-08-29", "待审核")] },
  { id: "pub-004", title: "MRD 动态监测在围术期管理中的价值", sourceContentId: "c6", cover: "MRD 监测封面", owner: "王老师", status: "已发布", createdAt: "2026-08-18", failureReason: "", retryCount: 0, versions: [makePublishVersion("公众号", "MRD 动态监测在围术期管理中的价值", "2026-08-18", "已发布"), makePublishVersion("视频号", "MRD 动态监测在围术期管理中的价值", "2026-08-18", "已发布")] },
  { id: "pub-005", title: "合规视角下的检测产品科普边界", sourceContentId: "c9", cover: "合规边界封面", owner: "法务赵", status: "发布异常", createdAt: "2026-08-23", failureReason: "视频素材格式异常", retryCount: 1, versions: [makePublishVersion("视频号", "合规视角下的检测产品科普边界", "2026-08-25", "发布异常")] },
  { id: "pub-006", title: "一张图读懂肿瘤基因检测报告", sourceContentId: "asset-a2", sourceAssetId: "a2", cover: "检测报告长图封面", owner: "何珊", status: "待装配", createdAt: "2026-08-24", failureReason: "", retryCount: 0, versions: [makePublishVersion("公众号", "一张图读懂肿瘤基因检测报告", "2026-08-31", "待装配", { cover: "", disclaimer: "" }), makePublishVersion("小红书", "一张图读懂肿瘤基因检测报告", "2026-08-31", "待装配", { images: "" }), makePublishVersion("知乎", "一张图读懂肿瘤基因检测报告", "2026-08-31", "待装配", { disclaimer: "" })] }
];

type DbReadResponse<T> = {
  success: boolean;
  exists?: boolean;
  value?: T;
  error?: string;
};

function usePersistentState<T>(key: string, seed: T) {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === "undefined") return seed;
    const saved = window.localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : seed;
  });
  const [hydrated, setHydrated] = useState(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let active = true;
    async function loadFromDb() {
      try {
        const response = await fetch(`/api/db?key=${encodeURIComponent(key)}`, { cache: "no-store" });
        const data = await readApiJson<DbReadResponse<T>>(response, "读取后端数据库失败");
        if (!active) return;
        if (response.ok && data.success && data.exists) {
          setValue(data.value as T);
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (active) setHydrated(true);
      }
    }
    loadFromDb();
    return () => {
      active = false;
    };
  }, [key]);

  useEffect(() => {
    if (!hydrated) return;
    if (typeof window !== "undefined") {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value })
      }).catch((error) => console.error(error));
    }, 300);
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [hydrated, key, value]);

  return [value, setValue] as const;
}

function badgeClass(value: string) {
  if (["高", "需修改", "逾期", "发布审核", "待医学审核", "待合规审核"].includes(value)) return "bg-red-50 text-red-700 border-red-100";
  if (["中", "进行中", "待质检", "已排期"].includes(value)) return "bg-amber-50 text-amber-700 border-amber-100";
  if (["已通过", "已发布", "已复盘", "已完成"].includes(value)) return "bg-emerald-50 text-emerald-700 border-emerald-100";
  return "bg-stone-100 text-stone-600 border-stone-200";
}

function Card({ children, className = "", ...props }: React.HTMLAttributes<HTMLElement> & { children: React.ReactNode }) {
  return <section {...props} className={`rounded-lg border border-[#e3dccd] bg-[#fbf8f1] shadow-soft ${className}`}>{children}</section>;
}

function SectionTitle({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="text-lg font-semibold text-ink">{title}</h2>
      {action}
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs ${badgeClass(String(children))}`}>{children}</span>;
}

async function callAi<T>(payload: { task: "title" | "outline" | "monthly_review" | "production_tool"; content?: Content; contents?: Content[]; module?: string; template?: string; moduleConfig?: SopModuleConfig }): Promise<AiSuccessResponse<T>> {
  const response = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = (await response.json()) as AiResponse<T>;
  if (!response.ok || !data.success || !data.result) {
    throw new Error(data.error || "AI 调用失败，请稍后重试");
  }
  return { success: true, result: data.result, warning: data.warning };
}

async function readApiJson<T>(response: Response, fallback: string): Promise<T> {
  const text = await response.text();
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error(`${fallback}：接口返回了非 JSON 内容，请重启开发服务后重试。`);
  }
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(`${fallback}：接口返回结构异常，请稍后重试。`);
  }
}

export default function Page() {
  const [active, setActive] = useState("工作台");
  const [topics, setTopics] = usePersistentState<Topic[]>("og-topics-v1", seedTopics);
  const [contents, setContents] = usePersistentState<Content[]>("og-contents-v1", seedContents);
  const [assets, setAssets] = usePersistentState<Asset[]>("og-assets-v1", seedAssets);
  const [publishTasks, setPublishTasks] = usePersistentState<PublishTask[]>("og-publish-tasks-v1", seedPublishTasks);
  const [drawerId, setDrawerId] = useState<string | null>(contents[0]?.id ?? null);
  const [publishDrawerId, setPublishDrawerId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("全部");
  const [filterPlatform, setFilterPlatform] = useState("全部");
  const [filterPriority, setFilterPriority] = useState("全部");
  const [calendarView, setCalendarView] = useState<"月历" | "列表">("月历");
  const [publishView, setPublishView] = useState<"发布日历" | "发布车间" | "账号管理" | "发布记录">("发布日历");
  const [topicModalOpen, setTopicModalOpen] = useState(false);
  const [topicDraft, setTopicDraft] = useState<TopicDraft>(() => defaultTopicDraft());
  const [topicFormError, setTopicFormError] = useState("");
  const [editingTopicId, setEditingTopicId] = useState<string | null>(null);

  useEffect(() => {
    const migrated = contents.map((item) => ({ ...item, status: normalizeBoardStatus(item.status) }));
    if (migrated.some((item, index) => item.status !== contents[index].status)) {
      setContents(migrated);
    }
  }, [contents, setContents]);

  useEffect(() => {
    const normalized = normalizeTopicCodes(topics);
    if (normalized.some((item, index) => item.topicCode !== topics[index].topicCode)) {
      setTopics(normalized);
      setContents(contents.map((content) => {
        const normalizedTopic = normalized.find((topic) => topic.id === content.topicId);
        return normalizedTopic ? { ...content, topicCode: normalizedTopic.topicCode } : content;
      }));
    }
  }, [contents, setContents, setTopics, topics]);

  const normalizedTopics = topics.map((item, index) => ({
    ...item,
    topicCode: isTopicCode(item.topicCode) ? item.topicCode : makeTopicCode(index),
    status: normalizeTopicStatus(item.status),
    plannedPublishAt: item.plannedPublishAt || `2026-09-${String(1 + (index % 9)).padStart(2, "0")} 10:00`
  }));
  const normalizedContents = contents.map((item) => {
    const topic = normalizedTopics.find((topicItem) => topicItem.id === item.topicId);
    return { ...item, topicCode: item.topicCode || topic?.topicCode || item.topicId, status: normalizeBoardStatus(item.status) };
  });
  const normalizedPublishTasks = publishTasks.map((task) => {
    const versions = task.versions.map((version) => ({ ...version, publishStatus: normalizePublishStatus(version.publishStatus) }));
    return { ...task, versions, status: aggregatePublishStatus(versions) };
  });
  const publishRecords = normalizedPublishTasks.flatMap((task) => task.versions.filter((version) => version.result !== "待发布").map((version) => makePublishRecord(task, version)));
  const selectedPublishTask = normalizedPublishTasks.find((item) => item.id === publishDrawerId) ?? null;
  const selected = normalizedContents.find((item) => item.id === drawerId) ?? null;
  const published = normalizedContents.filter((item) => item.status === "已发布" || item.status === "已复盘");
  const weekPlans = normalizedContents.filter((item) => item.publishDate >= "2026-08-24" && item.publishDate <= "2026-08-30");
  const stats = {
    plan: weekPlans.length,
    published: published.length,
    review: normalizedContents.filter((item) => item.status === "发布审核").length,
    overdue: normalizedContents.filter((item) => item.deadline < "2026-08-24" && !["已发布", "已复盘"].includes(item.status)).length,
    ontime: Math.round((normalizedContents.filter((item) => item.progress >= 70).length / normalizedContents.length) * 100)
  };

  const trendData = published.map((item) => ({
    name: item.publishDate.slice(5),
    阅读播放: item.metrics.views,
    互动: item.metrics.likes + item.metrics.saves + item.metrics.comments + item.metrics.shares,
    涨粉线索: item.metrics.followers + item.metrics.leads
  }));

  const platformData = platforms.map((platform) => ({
    name: platform,
    value: published.filter((item) => item.platforms.includes(platform)).reduce((sum, item) => sum + item.metrics.views, 0),
    互动: published.filter((item) => item.platforms.includes(platform)).reduce((sum, item) => sum + item.metrics.likes + item.metrics.comments + item.metrics.saves, 0)
  }));

  const typeData = contentTypes.map((type) => ({
    name: type,
    value: published.filter((item) => item.type === type).reduce((sum, item) => sum + item.metrics.views, 0)
  }));

  function addTopic() {
    setTopicDraft({ ...defaultTopicDraft(), topicCode: makeUniqueTopicCode(normalizedTopics) });
    setTopicFormError("");
    setEditingTopicId(null);
    setTopicModalOpen(true);
  }

  function editTopic(topic: Topic) {
    setTopicDraft({
      topicCode: topic.topicCode,
      title: topic.title,
      type: topic.type,
      audience: topic.audience,
      platforms: topic.platforms,
      goal: topic.goal,
      source: topic.source,
      keywords: topic.keywords,
      reference: topic.reference,
      priority: topic.priority,
      status: normalizeTopicStatus(topic.status),
      owner: topic.owner,
      plannedPublishAt: topic.plannedPublishAt || "2026-08-30 10:00"
    });
    setEditingTopicId(topic.id);
    setTopicFormError("");
    setTopicModalOpen(true);
  }

  function saveTopic() {
    if (!topicDraft.title.trim()) {
      setTopicFormError("请填写选题名称");
      return;
    }
    if (topicDraft.platforms.length === 0) {
      setTopicFormError("请至少选择一个发布平台");
      return;
    }
    if (editingTopicId) {
      const nextTopic = {
        ...topicDraft,
        topicCode: topics.find((item) => item.id === editingTopicId)?.topicCode || makeUniqueTopicCode(normalizedTopics),
        title: topicDraft.title.trim(),
        keywords: topicDraft.keywords.trim(),
        reference: topicDraft.reference.trim(),
        status: normalizeTopicStatus(topicDraft.status),
        plannedPublishAt: topicDraft.plannedPublishAt.trim()
      };
      setTopics(topics.map((item) => (item.id === editingTopicId ? { ...item, ...nextTopic } : item)));
      setContents(contents.map((item) => item.topicId === editingTopicId ? {
        ...item,
        title: nextTopic.title,
        topicCode: nextTopic.topicCode,
        type: nextTopic.type,
        audience: nextTopic.audience,
        platforms: nextTopic.platforms,
        goal: nextTopic.goal,
        owner: nextTopic.owner,
        priority: nextTopic.priority,
        materialLinks: nextTopic.reference || item.materialLinks,
        publishDate: nextTopic.plannedPublishAt.slice(0, 10) || item.publishDate
      } : item));
      setTopicModalOpen(false);
      setTopicFormError("");
      setEditingTopicId(null);
      setActive("选题库");
      return;
    }
    const next: Topic = {
      id: makeLocalId("t"),
      ...topicDraft,
      topicCode: makeUniqueTopicCode(normalizedTopics),
      title: topicDraft.title.trim(),
      keywords: topicDraft.keywords.trim(),
      reference: topicDraft.reference.trim(),
      status: normalizeTopicStatus(topicDraft.status),
      plannedPublishAt: topicDraft.plannedPublishAt.trim(),
      createdAt: todayIsoDate()
    };
    setTopics([next, ...topics]);
    setSearch("");
    setFilterType("全部");
    setFilterPlatform("全部");
    setFilterPriority("全部");
    setActive("选题库");
    setTopicModalOpen(false);
    setTopicFormError("");
  }

  function launchTopic(topic: Topic) {
    if (contents.some((item) => item.topicId === topic.id)) return;
    const topicCode = isTopicCode(topic.topicCode) ? topic.topicCode : makeUniqueTopicCode(normalizedTopics);
    const content: Content = {
      id: makeLocalId("c"),
      topicId: topic.id,
      topicCode,
      title: topic.title,
      outline: "背景痛点；关键知识；临床/用户价值；风险提示；发布建议。",
      materialLinks: topic.reference,
      type: topic.type,
      audience: topic.audience,
      platforms: topic.platforms,
      goal: topic.goal,
      owner: topic.owner,
      collaborators: "医学、设计、审核",
      deadline: topic.plannedPublishAt?.slice(0, 10) || "2026-08-29",
      priority: topic.priority,
      status: "制作中",
      currentStep: "选题确认",
      progress: 10,
      medicalReview: "待医学审核",
      complianceReview: "待合规审核",
      riskTags: ["数据来源"],
      medicalOpinion: "待补充医学审核意见。",
      complianceOpinion: "待补充合规审核意见。",
      publishDate: topic.plannedPublishAt?.slice(0, 10) || "2026-08-30",
      publishLink: "",
      packageReady: false,
      actualPublishTime: "",
      metrics: { views: 0, likes: 0, saves: 0, comments: 0, shares: 0, followers: 0, leads: 0, completionRate: 0, reach: 0 },
      rating: "一般",
      review: "待发布后复盘。",
      sopTemplate: topic.type === "会议预热" ? "会议活动传播 SOP" : "医学科普图文 SOP",
      steps: makeSteps(1)
    };
    setTopics(topics.map((item) => (item.id === topic.id ? { ...item, ...topic, topicCode, status: "已立项" } : item)));
    setContents([content, ...contents]);
    setDrawerId(content.id);
    setActive("生产车间");
  }

  function deleteTopic(id: string) {
    const topic = topics.find((item) => item.id === id);
    if (!topic) return;
    const hasContent = contents.some((item) => item.topicId === id);
    const message = hasContent
      ? `确认删除选题「${topic.title}」？关联的内容主卡和生产工单也会同步删除。`
      : `确认删除选题「${topic.title}」？`;
    if (!window.confirm(message)) return;
    setTopics(topics.filter((item) => item.id !== id));
    setContents(contents.filter((item) => item.topicId !== id));
    setDrawerId((current) => {
      const deletingContent = contents.find((item) => item.topicId === id && item.id === current);
      return deletingContent ? null : current;
    });
    setTopicModalOpen(false);
    setEditingTopicId(null);
    setTopicFormError("");
    setActive("选题库");
  }

  function updateContent(id: string, patch: Partial<Content>) {
    setContents(contents.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }

  function moveContent(id: string, nextStatus: BoardStatus) {
    const item = normalizedContents.find((content) => content.id === id);
    if (!item) return;
    const currentIndex = boardStatuses.indexOf(item.status);
    const nextIndex = boardStatuses.indexOf(nextStatus);
    if (nextIndex !== currentIndex + 1 && nextIndex !== currentIndex - 1 && nextStatus !== item.status) {
      alert("请按看板顺序逐步流转，不能跳过人工确认节点。");
      return;
    }
    if (nextStatus === "已排期" && (item.medicalReview !== "已通过" || item.complianceReview !== "已通过")) {
      alert("医学审核与合规审核均通过后，才允许进入已排期。");
      return;
    }
    if (nextStatus === "已发布") {
      markPublished(item);
      return;
    }
    updateContent(id, { status: nextStatus });
  }

  function advanceStep(content: Content, reverse = false) {
    const index = sopSteps.indexOf(content.currentStep);
    const nextIndex = Math.max(0, Math.min(sopSteps.length - 1, index + (reverse ? -1 : 1)));
    const nextStep = sopSteps[nextIndex];
    const progress = Math.max(10, Math.round(((nextIndex + 1) / sopSteps.length) * 100));
    const status: BoardStatus = nextStep === "医学审核" || nextStep === "合规校验" ? "发布审核" : progress >= 90 ? "已排期" : "制作中";
    moveContent(content.id, status);
    updateContent(content.id, { currentStep: nextStep, progress, status });
  }

  function markPublished(content: Content) {
    updateContent(content.id, {
      status: "已发布",
      publishLink: content.publishLink || `https://example.com/published/${content.id}`,
      actualPublishTime: nowInputDateTime(),
      metrics: content.metrics.views
        ? content.metrics
        : { views: 7600, likes: 280, saves: 190, comments: 42, shares: 70, followers: 31, leads: 8, completionRate: 63, reach: 12000 }
    });
  }

  function updatePublishTask(id: string, patch: Partial<PublishTask>) {
    setPublishTasks(publishTasks.map((task) => {
      if (task.id !== id) return task;
      const next = { ...task, ...patch };
      return { ...next, status: aggregatePublishStatus(next.versions) };
    }));
  }

  function updatePublishVersion(taskId: string, versionId: string, patch: Partial<PlatformPublishVersion>, resetReview = false) {
    setPublishTasks(publishTasks.map((task) => {
      if (task.id !== taskId) return task;
      const versions = task.versions.map((version) => version.id === versionId ? {
        ...version,
        ...patch,
        reviewStatus: resetReview ? "待审核" : patch.reviewStatus ?? version.reviewStatus
      } : version);
      return { ...task, versions, status: aggregatePublishStatus(versions) };
    }));
  }

  function addPublishTask(sourceId?: string) {
    const source = normalizedContents.find((item) => item.id === sourceId) ?? normalizedContents[0];
    const title = source?.title ?? "新发布任务";
    const task: PublishTask = {
      id: makeLocalId("pub"),
      title,
      sourceContentId: source?.id ?? "",
      cover: source?.title ? `${source.title}封面` : "",
      owner: source?.owner ?? "林舟",
      status: "待装配",
      createdAt: todayIsoDate(),
      failureReason: "",
      retryCount: 0,
      versions: publishPlatforms.map((platform) => makePublishVersion(platform, title, "2026-09-01", "待装配", { id: makeLocalId(`pv-${platform}`) }))
    };
    setPublishTasks([task, ...publishTasks]);
    setPublishDrawerId(task.id);
    setActive("发布管理");
    setPublishView("发布车间");
  }

  function deletePublishTask(id: string) {
    const task = publishTasks.find((item) => item.id === id);
    if (!task) return;
    if (!window.confirm(`确认删除发布任务「${task.title}」？相关平台版本和发布记录也会从本地记录中移除。`)) return;
    setPublishTasks(publishTasks.filter((item) => item.id !== id));
    setPublishDrawerId((current) => current === id ? null : current);
    setActive("发布管理");
  }

  function importGenerationToPublish(record: CreatorGenerationRecord) {
    const versions: PlatformPublishVersion[] = [];
    record.results.forEach((result) => {
      const platform = creatorPlatformToPublishPlatform(result.platform);
      if (!platform) return;
      const body = result.markdown.trim() || result.title;
      const version = makePublishVersion(platform, result.title || record.title, todayIsoDate(), "待装配", {
        id: makeLocalId(`pv-${platform}`),
        title: result.title || record.title,
        cover: "",
        body,
        planTime: "",
        reviewStatus: "待审核",
        qualityLevel: "警告",
        qualityMessages: ["从生产车间历史记录导入，请补充平台素材、发布时间并完成发布前质检。"],
        publishStatus: "待装配",
        publishMode: "辅助发布",
        publishLink: "",
        actualPublishTime: "",
        result: "待发布",
        failureReason: "",
        retryCount: 0
      });
      if (platform === "公众号") {
        versions.push({ ...version, summary: textFromRichContent(result.markdown).slice(0, 80), source: "", disclaimer: "" });
        return;
      }
      if (platform === "小红书") {
        versions.push({ ...version, images: "", tags: "", firstComment: "" });
        return;
      }
      if (platform === "知乎") {
        versions.push({ ...version, source: "", disclaimer: "", tags: "" });
        return;
      }
      versions.push({ ...version, video: "", description: textFromRichContent(result.markdown).slice(0, 80), topics: "" });
    });

    if (versions.length === 0) {
      alert("当前历史记录没有可导入发布管理的平台版本。发布管理 MVP 支持公众号、小红书、知乎和视频号。");
      return;
    }

    const task: PublishTask = {
      id: makeLocalId("pub"),
      title: record.title,
      sourceContentId: `creator-history-${record.id}`,
      cover: "",
      owner: "运营",
      status: "待装配",
      createdAt: todayIsoDate(),
      failureReason: "",
      retryCount: 0,
      versions
    };
    setPublishTasks((current) => [task, ...current]);
    setPublishDrawerId(task.id);
    setActive("发布管理");
    setPublishView("发布车间");
  }

  function runPublishTaskQuality(taskId: string) {
    setPublishTasks(publishTasks.map((task) => {
      if (task.id !== taskId) return task;
      const versions = task.versions.map((version) => ({ ...version, ...runPublishQuality(version), publishStatus: version.publishStatus === "待装配" ? "待审核" as PublishTaskStatus : normalizePublishStatus(version.publishStatus) }));
      return { ...task, versions, status: aggregatePublishStatus(versions) };
    }));
  }

  function submitPublishReview(taskId: string) {
    const task = publishTasks.find((item) => item.id === taskId);
    if (!task) return;
    if (task.versions.some((version) => runPublishQuality(version).qualityLevel === "阻断")) {
      alert("存在阻断问题，不能提交审核。");
      return;
    }
    updatePublishTask(taskId, { versions: task.versions.map((version) => ({ ...version, publishStatus: "待审核", reviewStatus: "待审核", ...runPublishQuality(version) })) });
  }

  function approvePublishTask(taskId: string) {
    const task = publishTasks.find((item) => item.id === taskId);
    if (!task) return;
    updatePublishTask(taskId, { versions: task.versions.map((version) => ({ ...version, reviewStatus: "已通过", publishStatus: "待发布" })) });
  }

  function rejectPublishTask(taskId: string) {
    const task = publishTasks.find((item) => item.id === taskId);
    if (!task) return;
    updatePublishTask(taskId, { versions: task.versions.map((version) => ({ ...version, reviewStatus: "退回修改", publishStatus: "待装配" })) });
  }

  function publishTask(taskId: string) {
    const task = publishTasks.find((item) => item.id === taskId);
    if (!task) return;
    if (task.versions.some((version) => version.reviewStatus !== "已通过")) {
      alert("审核通过后才能发布。");
      return;
    }
    if (task.versions.some((version) => runPublishQuality(version).qualityLevel === "阻断")) {
      alert("存在阻断问题，不能发布。");
      return;
    }
    const versions = task.versions.map((version) => version.publishStatus === "已发布" ? version : MockPublishAdapter.publish(task, { ...version, publishStatus: "发布中" }));
    updatePublishTask(taskId, {
      versions,
      failureReason: versions.find((version) => version.publishStatus === "发布异常")?.failureReason ?? "",
      retryCount: Math.max(...versions.map((version) => version.retryCount), 0)
    });
  }

  function retryPublishTask(taskId: string) {
    const task = publishTasks.find((item) => item.id === taskId);
    if (!task) return;
    const versions = task.versions.map((version) => version.publishStatus === "发布异常" ? MockPublishAdapter.publish(task, { ...version, failureReason: "", retryCount: version.retryCount + 1 }) : version);
    updatePublishTask(taskId, { versions, failureReason: "", retryCount: Math.max(...versions.map((version) => version.retryCount), 0) });
  }

  function exportPublishCsv() {
    const header = ["任务标题", "平台", "负责人", "状态", "审核状态", "计划时间", "实际时间", "链接", "结果", "失败原因", "重试次数"];
    const rows = normalizedPublishTasks.flatMap((task) => task.versions.map((version) => [task.title, version.platform, task.owner, version.publishStatus, version.reviewStatus, version.planTime, version.actualPublishTime, version.publishLink, version.result, version.failureReason, version.retryCount]));
    const csv = [header, ...rows].map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([`\ufeff${csv}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "发布中心_发布任务.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  function exportCsv() {
    const header = ["选题ID", "标题", "类型", "平台", "负责人", "状态", "医学审核", "合规审核", "发布时间", "阅读播放", "点赞", "收藏", "评论", "转发", "涨粉", "线索"];
    const rows = normalizedContents.map((item) => [
      item.topicCode,
      item.title,
      item.type,
      item.platforms.join("/"),
      item.owner,
      item.status,
      item.medicalReview,
      item.complianceReview,
      item.publishDate,
      item.metrics.views,
      item.metrics.likes,
      item.metrics.saves,
      item.metrics.comments,
      item.metrics.shares,
      item.metrics.followers,
      item.metrics.leads
    ]);
    const csv = [header, ...rows].map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([`\ufeff${csv}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "运营中控台_运营数据.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  const filteredTopics = normalizedTopics
    .filter((item) => item.title.includes(search) || item.topicCode.includes(search) || item.keywords.includes(search) || item.owner.includes(search))
    .filter((item) => filterType === "全部" || item.type === filterType)
    .filter((item) => filterPlatform === "全部" || item.platforms.includes(filterPlatform as Platform))
    .filter((item) => filterPriority === "全部" || item.priority === filterPriority)
    .sort((a, b) => priorities.indexOf(a.priority) - priorities.indexOf(b.priority));

  return (
    <main className="flex min-h-screen bg-oat text-ink">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-[#ded6c6] bg-[#fbf8f1] px-4 py-5 lg:block">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-ink text-white"><Sparkles size={20} /></div>
          <div>
            <p className="text-xs text-moss">Work OS / 自媒体运营</p>
            <h1 className="text-xl font-bold">运营中控台</h1>
          </div>
        </div>
        {[
          ["工作台", LayoutDashboard],
          ["选题库", FileText],
          ["内容看板", KanbanSquare],
          ["生产车间", ClipboardCheck],
          ["发布管理", CalendarDays],
          ["数据复盘", BarChart3],
          ["内容资产库", Archive]
        ].map(([name, Icon]) => (
          <button
            key={String(name)}
            onClick={() => setActive(String(name))}
            className={`mb-2 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${active === name ? "bg-ink text-white shadow-soft" : "text-[#42564f] hover:bg-[#efe7d9]"}`}
          >
            <Icon size={18} />
            {String(name)}
          </button>
        ))}
      </aside>

      <section className="min-w-0 flex-1 lg:pl-64">
        <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[#ded6c6] bg-[#f5f1e8]/90 px-5 py-4 backdrop-blur">
          <div>
            <p className="text-sm text-moss">Work OS / 自媒体运营</p>
            <h2 className="text-2xl font-bold">{active === "生产车间" ? "生产车间 · 内容 SOP 标准化生产" : active}</h2>
          </div>
          <div className="flex gap-2">
            <button onClick={exportCsv} className="flex items-center gap-2 rounded-lg border border-[#d9cfbd] bg-[#fbf8f1] px-3 py-2 text-sm"><Download size={16} />导出 CSV</button>
            <button onClick={addTopic} className="flex items-center gap-2 rounded-lg bg-ink px-3 py-2 text-sm text-white"><Plus size={16} />新增选题</button>
          </div>
        </header>

        <div className="block border-b border-[#ded6c6] bg-[#fbf8f1] px-3 py-2 lg:hidden">
          <select value={active} onChange={(event) => setActive(event.target.value)} className="w-full rounded-lg border border-[#d9cfbd] bg-white px-3 py-2">
            {["工作台", "选题库", "内容看板", "生产车间", "发布管理", "数据复盘", "内容资产库"].map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>

        <div className="p-4 md:p-6">
          {active === "工作台" && <Dashboard stats={stats} contents={normalizedContents} trendData={trendData} platformData={platformData} open={setDrawerId} setActive={setActive} />}
          {active === "选题库" && <TopicLibrary topics={filteredTopics} editTopic={editTopic} search={search} setSearch={setSearch} filterType={filterType} setFilterType={setFilterType} filterPlatform={filterPlatform} setFilterPlatform={setFilterPlatform} filterPriority={filterPriority} setFilterPriority={setFilterPriority} />}
          {active === "内容看板" && <Board contents={normalizedContents} open={setDrawerId} moveContent={moveContent} setActive={setActive} />}
          {active === "生产车间" && <Workshop topics={normalizedTopics} contents={normalizedContents} open={setDrawerId} advanceStep={advanceStep} updateContent={updateContent} importGenerationToPublish={importGenerationToPublish} />}
          {active === "发布管理" && <PublishCenter tasks={normalizedPublishTasks} records={publishRecords} view={publishView} setView={setPublishView} calendarView={calendarView} setCalendarView={setCalendarView} openTask={setPublishDrawerId} addTask={addPublishTask} updateTask={updatePublishTask} deleteTask={deletePublishTask} runQuality={runPublishTaskQuality} submitReview={submitPublishReview} approve={approvePublishTask} reject={rejectPublishTask} publish={publishTask} retry={retryPublishTask} exportCsv={exportPublishCsv} />}
          {active === "数据复盘" && <ReviewPage contents={normalizedContents} trendData={trendData} platformData={platformData} typeData={typeData} updateContent={updateContent} />}
          {active === "内容资产库" && <AssetLibrary assets={assets} setAssets={setAssets} launchFromAsset={addTopic} />}
        </div>
      </section>

      {selected && <DetailDrawer content={selected} close={() => setDrawerId(null)} update={updateContent} />}
      {selectedPublishTask && <PublishTaskDrawer task={selectedPublishTask} contents={normalizedContents} assets={assets} close={() => setPublishDrawerId(null)} updateTask={updatePublishTask} updateVersion={updatePublishVersion} runQuality={runPublishTaskQuality} submitReview={submitPublishReview} approve={approvePublishTask} publish={publishTask} retry={retryPublishTask} />}
      {topicModalOpen && (
        <TopicModal
          draft={topicDraft}
          error={topicFormError}
          mode={editingTopicId ? "edit" : "create"}
          setDraft={setTopicDraft}
          close={() => {
            setTopicModalOpen(false);
            setEditingTopicId(null);
          }}
          submit={saveTopic}
          launch={editingTopicId ? () => {
            const current = topics.find((item) => item.id === editingTopicId);
            if (!current) return;
            launchTopic({
              ...current,
              ...topicDraft,
              title: topicDraft.title.trim() || current.title,
              keywords: topicDraft.keywords.trim(),
              reference: topicDraft.reference.trim(),
              status: "已立项",
              plannedPublishAt: topicDraft.plannedPublishAt.trim()
            });
            setTopicModalOpen(false);
            setEditingTopicId(null);
          } : undefined}
          canLaunch={Boolean(editingTopicId && !contents.some((item) => item.topicId === editingTopicId))}
          deleteTopic={editingTopicId ? () => deleteTopic(editingTopicId) : undefined}
        />
      )}
    </main>
  );
}

function Dashboard({ stats, contents, trendData, platformData, open, setActive }: { stats: { plan: number; published: number; review: number; overdue: number; ontime: number }; contents: Content[]; trendData: { name: string; 阅读播放: number; 互动: number; 涨粉线索: number }[]; platformData: { name: string; value: number; 互动: number }[]; open: (id: string) => void; setActive: (tab: string) => void }) {
  const best = [...contents].sort((a, b) => b.metrics.views - a.metrics.views)[0];
  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-5">
        {[
          ["本周计划发布数", stats.plan],
          ["已发布数", stats.published],
          ["待审核数", stats.review],
          ["逾期任务数", stats.overdue],
          ["本周准时交付率", `${stats.ontime}%`]
        ].map(([label, value]) => (
          <Card key={label} className="p-4">
            <p className="text-sm text-moss">{label}</p>
            <p className="mt-3 text-3xl font-bold">{value}</p>
          </Card>
        ))}
      </div>
      <Card className="p-5">
        <SectionTitle title="内容闭环流程图" />
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {processFlow.map((item, index) => (
            <div key={item} className="flex items-center gap-2">
              <span className="rounded-lg border border-[#d9cfbd] bg-white px-3 py-2 text-sm font-medium">{item}</span>
              {index < processFlow.length - 1 && <ChevronRight className="text-gold" size={18} />}
            </div>
          ))}
        </div>
      </Card>
      <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="p-5">
          <SectionTitle title="今日待办" />
          <div className="space-y-3">
            {contents.slice(0, 5).map((item, index) => (
              <button key={item.id} onClick={() => open(item.id)} className="grid w-full gap-3 rounded-lg border border-[#e3dccd] bg-white p-3 text-left md:grid-cols-[1fr_1fr_90px_80px]">
                <span className="font-medium">{["资料检索", "医学初稿", "视觉设计", "医学审核", "定时发布"][index]}</span>
                <span className="truncate text-sm text-moss">{item.title}</span>
                <span className="text-sm">{item.owner}</span>
                <Badge>{item.priority}</Badge>
              </button>
            ))}
          </div>
        </Card>
        <Card className="p-5">
          <SectionTitle title="未来 7 日发布计划" action={<button onClick={() => setActive("发布管理")} className="text-sm text-moss">查看发布管理</button>} />
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: 7 }, (_, i) => `2026-08-${String(24 + i).padStart(2, "0")}`).map((date) => (
              <button key={date} onClick={() => setActive("发布管理")} className="min-h-32 rounded-lg border border-[#e3dccd] bg-white p-2 text-left">
                <p className="text-xs text-moss">{date.slice(5)}</p>
                {contents.filter((item) => item.publishDate === date).slice(0, 2).map((item) => (
                  <p key={item.id} className="mt-2 rounded px-2 py-1 text-xs text-white" style={{ background: platformColors[item.platforms[0]] }}>{item.platforms[0]} · {item.title.slice(0, 8)}</p>
                ))}
              </button>
            ))}
          </div>
        </Card>
      </div>
      <div className="grid gap-5 xl:grid-cols-3">
        <ChartCard title="阅读/播放趋势" className="xl:col-span-2">
          <ResponsiveContainer width="100%" height={250}><AreaChart data={trendData}><CartesianGrid strokeDasharray="3 3" stroke="#e3dccd" /><XAxis dataKey="name" /><YAxis /><Tooltip /><Area type="monotone" dataKey="阅读播放" stroke="#17352f" fill="#667f55" fillOpacity={0.2} /></AreaChart></ResponsiveContainer>
        </ChartCard>
        <Card className="p-5">
          <SectionTitle title="本月表现最佳内容" />
          <h3 className="text-lg font-semibold">{best.title}</h3>
          <p className="mt-3 text-sm text-moss">阅读/播放量 {best.metrics.views.toLocaleString()} · 收藏率 {Math.round((best.metrics.saves / Math.max(best.metrics.views, 1)) * 100)}% · 互动率 {Math.round(((best.metrics.likes + best.metrics.comments + best.metrics.shares) / Math.max(best.metrics.views, 1)) * 100)}%</p>
          <button onClick={() => open(best.id)} className="mt-5 rounded-lg bg-ink px-4 py-2 text-sm text-white">查看详情</button>
        </Card>
      </div>
      <ChartCard title="平台表现对比">
        <ResponsiveContainer width="100%" height={230}><BarChart data={platformData}><CartesianGrid strokeDasharray="3 3" stroke="#e3dccd" /><XAxis dataKey="name" /><YAxis /><Tooltip /><Bar dataKey="value" name="阅读/播放" fill="#17352f" /><Bar dataKey="互动" fill="#c59b45" /></BarChart></ResponsiveContainer>
      </ChartCard>
    </div>
  );
}

function TopicLibrary(props: { topics: Topic[]; editTopic: (topic: Topic) => void; search: string; setSearch: (v: string) => void; filterType: string; setFilterType: (v: string) => void; filterPlatform: string; setFilterPlatform: (v: string) => void; filterPriority: string; setFilterPriority: (v: string) => void }) {
  return (
    <Card className="p-5">
      <SectionTitle title="选题库" />
      <div className="mb-4 grid gap-3 md:grid-cols-[1fr_150px_150px_130px]">
        <label className="flex items-center gap-2 rounded-lg border border-[#d9cfbd] bg-white px-3"><Search size={16} /><input value={props.search} onChange={(e) => props.setSearch(e.target.value)} placeholder="搜索选题、选题ID、关键词、负责人" className="w-full bg-transparent py-2 outline-none" /></label>
        <Filter value={props.filterType} setValue={props.setFilterType} options={["全部", ...contentTypes]} />
        <Filter value={props.filterPlatform} setValue={props.setFilterPlatform} options={["全部", ...platforms]} />
        <Filter value={props.filterPriority} setValue={props.setFilterPriority} options={["全部", ...priorities]} />
      </div>
      <div className="overflow-x-auto thin-scrollbar">
        <table className="w-full min-w-[1100px] border-separate border-spacing-y-2 text-sm">
          <thead className="text-left text-moss"><tr>{["选题ID", "选题名称", "内容类型", "目标人群", "平台", "内容目标", "来源/关键词", "优先级", "状态", "负责人", "计划发布时间", "创建日期"].map((h) => <th key={h} className="px-3 py-2">{h}</th>)}</tr></thead>
          <tbody>
            {props.topics.map((topic) => (
              <tr key={topic.id} className="bg-white">
                <td className="rounded-l-lg px-3 py-3 font-mono text-xs text-moss">{topic.topicCode}</td>
                <td className="px-3 py-3 font-medium">
                  <button onClick={() => props.editTopic(topic)} className="text-left text-ink underline-offset-4 hover:underline">{topic.title}</button>
                  <p className="mt-1 text-xs font-normal text-moss">点击进入选题便捷页</p>
                </td>
                <td className="px-3">{topic.type}</td>
                <td className="px-3">{topic.audience}</td>
                <td className="px-3">{topic.platforms.join("、")}</td>
                <td className="px-3">{topic.goal}</td>
                <td className="px-3 text-moss">{topic.source} / {topic.keywords}</td>
                <td className="px-3"><Badge>{topic.priority}</Badge></td>
                <td className="px-3"><Badge>{normalizeTopicStatus(topic.status)}</Badge></td>
                <td className="px-3">{topic.owner}</td>
                <td className="px-3">{topic.plannedPublishAt || "待定"}</td>
                <td className="rounded-r-lg px-3">{topic.createdAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {props.topics.length === 0 && (
          <div className="rounded-lg border border-dashed border-[#d9cfbd] bg-white p-8 text-center text-moss">
            暂无符合条件的选题，可清空筛选或点击右上角“新增选题”。
          </div>
        )}
      </div>
    </Card>
  );
}

function TopicModal({ draft, error, mode, setDraft, close, submit, launch, canLaunch, deleteTopic }: { draft: TopicDraft; error: string; mode: "create" | "edit"; setDraft: (draft: TopicDraft) => void; close: () => void; submit: () => void; launch?: () => void; canLaunch?: boolean; deleteTopic?: () => void }) {
  function togglePlatform(platform: Platform) {
    const selected = draft.platforms.includes(platform);
    const nextPlatforms = selected ? draft.platforms.filter((item) => item !== platform) : [...draft.platforms, platform];
    setDraft({ ...draft, platforms: nextPlatforms });
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-ink/30 p-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg border border-[#d9cfbd] bg-[#fbf8f1] p-5 shadow-2xl thin-scrollbar">
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-moss">选题库便捷页</p>
            <h2 className="text-xl font-bold">{mode === "edit" ? "选题详情 / 编辑" : "新增选题"}</h2>
          </div>
          <button onClick={close} className="rounded-lg border border-[#d9cfbd] p-2"><X size={18} /></button>
        </div>
        {error && <p className="mb-4 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-[#d9cfbd] bg-[#f5f1e8] p-3">
            <p className="text-xs text-moss">选题ID</p>
            <p className="mt-2 font-mono text-sm font-semibold">{draft.topicCode || "保存时自动生成"}</p>
            <p className="mt-1 text-xs text-moss">系统自动生成且全局唯一，不支持手动修改。</p>
          </div>
          <Field label="选题名称" value={draft.title} onChange={(value) => setDraft({ ...draft, title: value })} />
          <SelectField label="内容类型" value={draft.type} options={contentTypes} onChange={(value) => setDraft({ ...draft, type: value as ContentType })} />
          <SelectField label="目标人群" value={draft.audience} options={["医生", "患者", "行业客户", "合作伙伴"]} onChange={(value) => setDraft({ ...draft, audience: value as Audience })} />
          <SelectField label="内容目标" value={draft.goal} options={["品牌曝光", "学术影响", "用户互动", "业务转化", "活动引流"]} onChange={(value) => setDraft({ ...draft, goal: value as Goal })} />
          <SelectField label="优先级" value={draft.priority} options={priorities} onChange={(value) => setDraft({ ...draft, priority: value as Priority })} />
          <SelectField label="状态" value={draft.status} options={topicStatuses} onChange={(value) => setDraft({ ...draft, status: value as TopicStatus })} />
          <Field label="选题来源" value={draft.source} onChange={(value) => setDraft({ ...draft, source: value })} />
          <Field label="负责人" value={draft.owner} onChange={(value) => setDraft({ ...draft, owner: value })} />
          <Field label="关键词" value={draft.keywords} onChange={(value) => setDraft({ ...draft, keywords: value })} />
          <Field label="参考资料链接" value={draft.reference} onChange={(value) => setDraft({ ...draft, reference: value })} />
          <Field label="计划发布时间" value={draft.plannedPublishAt} onChange={(value) => setDraft({ ...draft, plannedPublishAt: value })} />
        </div>
        <div className="mt-4">
          <p className="mb-2 text-xs text-moss">发布平台</p>
          <div className="flex flex-wrap gap-2">
            {platforms.map((platform) => (
              <button
                key={platform}
                onClick={() => togglePlatform(platform)}
                className={`rounded-lg border px-3 py-2 text-sm ${draft.platforms.includes(platform) ? "border-ink bg-ink text-white" : "border-[#d9cfbd] bg-white text-ink"}`}
              >
                {platform}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            {mode === "edit" && (
              <button onClick={deleteTopic} className="rounded-lg border border-red-100 bg-red-50 px-4 py-2 text-sm text-red-700">
                删除选题
              </button>
            )}
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <button onClick={close} className="rounded-lg border border-[#d9cfbd] bg-white px-4 py-2 text-sm">取消</button>
            {mode === "edit" && (
              <button onClick={launch} disabled={!canLaunch} className="rounded-lg border border-[#d9cfbd] bg-white px-4 py-2 text-sm disabled:text-stone-300">
                保存并立项进入生产
              </button>
            )}
            <button onClick={submit} className="rounded-lg bg-ink px-4 py-2 text-sm text-white">{mode === "edit" ? "保存修改" : "保存选题"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CreatorEditor({ content, onChange }: { content: string; onChange: (value: string) => void }) {
  const editor = useEditor({
    extensions: [StarterKit],
    content,
    immediatelyRender: false,
    onUpdate: ({ editor }) => onChange(editor.getHTML())
  });

  useEffect(() => {
    if (editor && editor.getHTML() !== content) {
      editor.commands.setContent(content);
    }
  }, [content, editor]);

  if (!editor) {
    return (
      <textarea
        value={content}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-72 w-full rounded-lg border border-[#d9cfbd] bg-white p-4 text-sm leading-7 outline-none"
      />
    );
  }

  return (
    <div className="rounded-lg border border-[#d9cfbd] bg-white">
      <div className="flex flex-wrap gap-2 border-b border-[#e3dccd] p-2">
        <button onClick={() => editor.chain().focus().toggleBold().run()} className={`rounded px-2 py-1 text-xs ${editor.isActive("bold") ? "bg-ink text-white" : "bg-[#f5f1e8]"}`}>加粗</button>
        <button onClick={() => editor.chain().focus().toggleBulletList().run()} className={`rounded px-2 py-1 text-xs ${editor.isActive("bulletList") ? "bg-ink text-white" : "bg-[#f5f1e8]"}`}>列表</button>
        <button onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className={`rounded px-2 py-1 text-xs ${editor.isActive("heading", { level: 2 }) ? "bg-ink text-white" : "bg-[#f5f1e8]"}`}>小标题</button>
      </div>
      <EditorContent editor={editor} className="creator-editor min-h-72 p-4 text-sm leading-7" />
    </div>
  );
}

function Workshop(_props: { topics: Topic[]; contents: Content[]; open: (id: string) => void; advanceStep: (content: Content, reverse?: boolean) => void; updateContent: (id: string, patch: Partial<Content>) => void; importGenerationToPublish: (record: CreatorGenerationRecord) => void }) {
  const { topics, importGenerationToPublish } = _props;
  const [profile, setProfile] = usePersistentState<CreatorProfile | null>("og-creator-profile-v1", null);
  const [profileHistory, setProfileHistory] = usePersistentState<CreatorProfileHistoryItem[]>("og-creator-profile-history-v1", []);
  const [styleSamples, setStyleSamples] = usePersistentState<string[]>("og-creator-style-samples-v1", ["", "", ""]);
  const [templates, setTemplates] = usePersistentState<ContentSopTemplate[]>("og-content-sop-templates-v1", defaultContentSopTemplates);
  const [selectedTemplateId, setSelectedTemplateId] = usePersistentState<string>("og-selected-content-sop-template-v1", defaultContentSopTemplates[0].id);
  const [templatePanel, setTemplatePanel] = useState<"list" | "edit">("list");
  const [editingTemplateId, setEditingTemplateId] = useState(defaultContentSopTemplates[0].id);
  const [expandedTemplateId, setExpandedTemplateId] = useState<string | null>(null);
  const [history, setHistory] = usePersistentState<CreatorGenerationRecord[]>("og-creator-history-v1", []);
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null);
  const [title, setTitle] = useState("如何把一次专业观点生产成多平台内容");
  const [productionSheet, setProductionSheet] = usePersistentState<CreatorProductionSheet>("og-creator-production-sheet-v1", defaultProductionSheet);
  const [results, setResults] = useState<GeneratedPlatformContent[]>([]);
  const [activePlatform, setActivePlatform] = useState<CreatorPlatformKey>("wechat");
  const [historySearch, setHistorySearch] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);
  const [generateLoading, setGenerateLoading] = useState(false);
  const [profilePanel, setProfilePanel] = useState<"summary" | "edit" | "history">("summary");
  const [showProfileSummary, setShowProfileSummary] = usePersistentState<boolean>("og-show-profile-summary-v1", false);
  const [showProfileExtract, setShowProfileExtract] = usePersistentState<boolean>("og-show-profile-extract-v1", false);
  const [showProductionSheet, setShowProductionSheet] = usePersistentState<boolean>("og-show-creator-production-sheet-v1", false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const normalizedTemplates = templates.map(normalizeContentSopTemplate);
  const activeContent = results.find((item) => item.platform === activePlatform) ?? results[0];
  const selectedTemplate = normalizedTemplates.find((template) => template.id === selectedTemplateId) ?? normalizedTemplates[0];
  const editingTemplate = normalizedTemplates.find((template) => template.id === editingTemplateId) ?? selectedTemplate ?? normalizedTemplates[0];
  const sheet = { ...defaultProductionSheet, ...productionSheet, platforms: productionSheet.platforms ?? defaultProductionSheet.platforms };
  const contentBriefValue = sheet.contentBrief || [
    sheet.corePoint ? `核心观点：${sheet.corePoint}` : "",
    sheet.evidenceMaterials ? `证据素材：${sheet.evidenceMaterials}` : "",
    sheet.keyPrompts ? `关键提示词（选填）：${sheet.keyPrompts}` : ""
  ].filter(Boolean).join("\n");
  const productionSheetForGenerate: CreatorProductionSheet = showProductionSheet ? sheet : {
    ...sheet,
    targetReader: "",
    corePoint: "",
    contentType: "",
    keyPrompts: "",
    contentGoal: "",
    evidenceMaterials: "",
    contentBrief: "",
    cta: "",
    referenceNotes: "",
    referenceAssets: []
  };
  const filteredHistory = history.filter((item) => {
    const keyword = historySearch.trim();
    if (!keyword) return true;
    return item.title.includes(keyword) || item.results.some((result) => creatorPlatformName(result.platform).includes(keyword) || result.title.includes(keyword));
  });

  function selectTopicForProduction(topicId: string) {
    const topic = topics.find((item) => item.id === topicId);
    if (!topic) return;
    const mappedPlatforms: CreatorPlatformKey[] = topic.platforms.map((platform) => {
      if (platform === "公众号") return "wechat";
      if (platform === "小红书") return "xiaohongshu";
      if (platform === "视频号" || platform === "抖音") return "shipinhao";
      return "wechat";
    });
    setTitle(topic.title);
    setProductionSheet((current) => ({
      ...current,
      targetReader: topic.audience,
      contentType: topic.type,
      contentGoal: topic.goal,
      platforms: Array.from(new Set(mappedPlatforms)),
      contentBrief: [
        topic.keywords ? `关键词：${topic.keywords}` : "",
        topic.source ? `选题来源：${topic.source}` : "",
        topic.reference ? `参考资料：${topic.reference}` : ""
      ].filter(Boolean).join("\n"),
      referenceNotes: topic.reference || current.referenceNotes
    }));
    setNotice(`已带入选题「${topic.topicCode} · ${topic.title}」，可继续编辑标题或内容方向。`);
  }

  useEffect(() => {
    if (typeof window === "undefined") return;
    const migrationKey = "og-content-sop-templates-migrated-v2";
    if (window.localStorage.getItem(migrationKey)) return;
    setTemplates((current) => {
      const normalizedCurrent = current.map(normalizeContentSopTemplate);
      const missingDefaults = defaultContentSopTemplates.filter((template) => !normalizedCurrent.some((item) => item.id === template.id));
      return [...missingDefaults, ...normalizedCurrent];
    });
    window.localStorage.setItem(migrationKey, "true");
  }, [setTemplates]);

  function currentProfileContent(profileValue: CreatorProfile) {
    return [
      `语气：${profileValue.tone}`,
      `受众：${profileValue.audience}`,
      `结构偏好：${profileValue.structurePreference}`,
      `禁用表达：${profileValue.tabooWords.join("、") || "暂无"}`
    ].join("\n");
  }

  function saveProfileToHistory() {
    const current = profile ?? defaultCreatorProfile;
    const title = window.prompt("请输入历史画像标题", `人设画像 ${nowZhDate()}`);
    if (!title) return;
    setProfileHistory((items) => [{
      id: makeLocalId("profile"),
      title,
      content: currentProfileContent(current),
      styleKeywords: current.styleKeywords,
      profile: current,
      createdAt: nowZhDateTime()
    }, ...items].slice(0, 20));
    setNotice("当前人设画像已保存到历史画像。");
  }

  function loadProfileFromHistory(item: CreatorProfileHistoryItem) {
    setProfile(item.profile);
    setProfilePanel("summary");
    setNotice(`已载入历史画像「${item.title}」。`);
  }

  function deleteProfileHistory(id: string) {
    setProfileHistory((items) => items.filter((item) => item.id !== id));
  }

  function updateSample(index: number, value: string) {
    setStyleSamples(styleSamples.map((sample, sampleIndex) => sampleIndex === index ? value : sample));
  }

  function togglePlatform(platform: CreatorPlatformKey) {
    setProductionSheet((current) => ({
      ...current,
      platforms: current.platforms.includes(platform) ? current.platforms.filter((item) => item !== platform) : [...current.platforms, platform]
    }));
  }

  function updateProductionSheet(patch: Partial<CreatorProductionSheet>) {
    setProductionSheet((current) => ({ ...current, ...patch }));
  }

  function addReferenceAssets(files: FileList | null) {
    if (!files) return;
    const assets = Array.from(files).map((file) => ({
      id: `ref-${file.name}-${file.lastModified}-${file.size}`,
      name: file.name,
      type: file.type || file.name.split(".").pop()?.toUpperCase() || "未知类型",
      size: file.size
    }));
    setProductionSheet((current) => {
      const currentAssets = current.referenceAssets ?? [];
      const nextAssets = [...currentAssets];
      assets.forEach((asset) => {
        if (!nextAssets.some((item) => item.id === asset.id)) nextAssets.push(asset);
      });
      return { ...current, referenceAssets: nextAssets };
    });
  }

  function removeReferenceAsset(id: string) {
    setProductionSheet((current) => ({ ...current, referenceAssets: (current.referenceAssets ?? []).filter((asset) => asset.id !== id) }));
  }

  function updateProfileDraft(patch: Partial<CreatorProfile>) {
    setProfile((current) => ({ ...(current ?? defaultCreatorProfile), ...patch }));
  }

  function updateProfileList(field: "styleKeywords" | "tabooWords", value: string) {
    updateProfileDraft({ [field]: value.split(/[、,\n]/).map((item) => item.trim()).filter(Boolean) } as Partial<CreatorProfile>);
  }

  async function extractProfile() {
    const samples = styleSamples.map((sample) => sample.trim()).filter(Boolean);
    if (samples.length < 3) {
      setError("请先粘贴 3 篇文章样本，再提取人设。");
      return;
    }
    setProfileLoading(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/style-extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ samples })
      });
      const data = await readApiJson<{ success: boolean; profile?: CreatorProfile; warning?: string; error?: string }>(response, "人设提取失败");
      if (!response.ok || !data.success || !data.profile) {
        throw new Error(data.error || "人设提取失败");
      }
      setProfile(data.profile);
      setNotice(data.warning || "人设画像已生成，并保存到本地。");
    } catch (err) {
      setError(err instanceof Error ? err.message : "人设提取失败");
    } finally {
      setProfileLoading(false);
    }
  }

  async function generateContent() {
    if (!title.trim()) {
      setError("请先输入主标题。");
      return;
    }
    if (sheet.platforms.length === 0) {
      setError("请至少选择一个发布平台。");
      return;
    }
    if (!selectedTemplate) {
      setError("请先选择一套内容模板（SOP）。");
      return;
    }
    setGenerateLoading(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          productionSheet: productionSheetForGenerate,
          profile: profile ?? defaultCreatorProfile,
          selectedTemplate
        })
      });
      const data = await readApiJson<{ success: boolean; results?: GeneratedPlatformContent[]; error?: string }>(response, "多平台内容生成失败");
      if (!response.ok || !data.success || !Array.isArray(data.results)) {
        throw new Error(data.error || "多平台内容生成失败");
      }
      const normalized = data.results.map((item: GeneratedPlatformContent) => {
        return { ...item, qualityReport: runCreatorQualityCheck(item.markdown, selectedTemplate) };
      });
      setResults(normalized);
      setActivePlatform(normalized[0]?.platform ?? "wechat");
      setHistory((current) => [{
        id: makeLocalId("gen"),
        title,
        platforms: normalized.map((item: GeneratedPlatformContent) => item.platform),
        results: normalized,
        profileSnapshot: profile ?? defaultCreatorProfile,
        createdAt: nowZhDateTime()
      }, ...current].slice(0, 30));
      setNotice("已生成多平台内容草稿，AI 结果需人工编辑与质检后使用。");
    } catch (err) {
      setError(err instanceof Error ? err.message : "多平台内容生成失败");
    } finally {
      setGenerateLoading(false);
    }
  }

  function updatePlatformContent(platform: CreatorPlatformKey, markdown: string) {
    setResults((current) => current.map((item) => {
      if (item.platform !== platform) return item;
      return { ...item, markdown, qualityReport: runCreatorQualityCheck(markdown, selectedTemplate) };
    }));
  }

  function runActiveQuality() {
    if (!activeContent) return;
    updatePlatformContent(activeContent.platform, activeContent.markdown);
    setNotice(`${creatorPlatformName(activeContent.platform)}内容已完成本地质检。`);
  }

  async function copyActiveContent() {
    if (!activeContent) return;
    await navigator.clipboard.writeText(activeContent.markdown);
    setNotice("当前平台内容已复制到剪贴板。");
  }

  function downloadText(filename: string, text: string, type = "text/markdown;charset=utf-8") {
    const blob = new Blob([text], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  function exportActiveMarkdown() {
    if (!activeContent) return;
    downloadText(`${title}_${creatorPlatformName(activeContent.platform)}.md`, activeContent.markdown);
  }

  function saveDraftToHistory() {
    if (results.length === 0) return;
    setHistory((current) => [{
      id: makeLocalId("draft"),
      title,
      platforms: results.map((item) => item.platform),
      results,
      profileSnapshot: profile ?? defaultCreatorProfile,
      createdAt: nowZhDateTime()
    }, ...current].slice(0, 30));
    setNotice("草稿已保存到本地历史记录。");
  }

  function exportTemplates() {
    downloadText("内容SOP模板库.json", JSON.stringify(normalizedTemplates, null, 2), "application/json;charset=utf-8");
  }

  function addTemplate() {
    const base = selectedTemplate ?? normalizeContentSopTemplate(defaultContentSopTemplates[0]);
    const nextTemplate: ContentSopTemplate = {
      ...base,
      id: makeLocalId("sop"),
      name: "新内容模板 SOP",
      category: "自定义模板",
      version: "v1.0"
    };
    setTemplates((current) => [...current, nextTemplate]);
    setSelectedTemplateId(nextTemplate.id);
    setEditingTemplateId(nextTemplate.id);
    setTemplatePanel("edit");
  }

  function editTemplate(template: ContentSopTemplate) {
    setEditingTemplateId(template.id);
    setTemplatePanel("edit");
  }

  function patchTemplate(id: string, patch: Partial<ContentSopTemplate>) {
    setTemplates((current) => current.map((item) => item.id === id ? normalizeContentSopTemplate({ ...item, ...patch }) : item));
  }

  function patchTemplateSection<K extends "personaCard" | "topicCard" | "contentSop" | "platformRequirements">(id: string, section: K, patch: Partial<ContentSopTemplate[K]>) {
    setTemplates((current) => current.map((item) => {
      if (item.id !== id) return item;
      const normalized = normalizeContentSopTemplate(item);
      return normalizeContentSopTemplate({ ...normalized, [section]: { ...normalized[section], ...patch } });
    }));
  }

  function saveTemplateAsCopy(template: ContentSopTemplate) {
    const copy = normalizeContentSopTemplate({ ...template, id: makeLocalId("sop"), name: `${template.name} 副本` });
    setTemplates((current) => [copy, ...current]);
    setEditingTemplateId(copy.id);
    setSelectedTemplateId(copy.id);
    setNotice("已另存为新模板，可继续编辑。");
  }

  function deleteTemplate(template: ContentSopTemplate) {
    if (!window.confirm(`确认删除模板「${template.name}」？`)) return;
    setTemplates((current) => {
      const next = current.filter((item) => item.id !== template.id);
      if (selectedTemplateId === template.id) {
        setSelectedTemplateId(next[0]?.id ?? defaultContentSopTemplates[0].id);
      }
      if (editingTemplateId === template.id) {
        setEditingTemplateId(next[0]?.id ?? defaultContentSopTemplates[0].id);
        setTemplatePanel("list");
      }
      return next.length > 0 ? next : defaultContentSopTemplates;
    });
  }

  function uploadTemplates(file: File | null) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed) || parsed.some((item) => !item.name || !item.personaCard || !item.topicCard || !item.contentSop || !item.platformRequirements)) {
          throw new Error("模板 JSON 结构不正确");
        }
        const normalized = parsed.map((item) => normalizeContentSopTemplate(item));
        setTemplates(normalized);
        setSelectedTemplateId(normalized[0]?.id ?? defaultContentSopTemplates[0].id);
        setNotice("内容 SOP 模板已从 JSON 导入。");
      } catch (err) {
        setError(err instanceof Error ? err.message : "模板导入失败");
      }
    };
    reader.readAsText(file, "utf-8");
  }

  function loadHistory(record: CreatorGenerationRecord) {
    setTitle(record.title);
    setResults(record.results);
    setActivePlatform(record.results[0]?.platform ?? "wechat");
    setNotice("已载入历史生成记录，可继续编辑、质检或导出。");
  }

  function importHistoryToPublish(record: CreatorGenerationRecord) {
    importGenerationToPublish(record);
    setExpandedHistoryId(null);
  }

  function deleteHistoryRecord(record: CreatorGenerationRecord) {
    if (!window.confirm(`确认删除历史生成记录「${record.title}」？`)) return;
    setHistory((current) => current.filter((item) => item.id !== record.id));
    setExpandedHistoryId((current) => current === record.id ? null : current);
    setNotice("历史生成记录已删除。");
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
      <div className="space-y-5">
        <Card className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold">个人 IP 多平台内容生产台</h3>
              <p className="mt-1 text-sm text-moss">围绕人设提取、多平台生成、富文本编辑、本地质检和导出，先打通可用生产链路。</p>
            </div>
            <Badge>DeepSeek 接口 · 本地保存</Badge>
          </div>
        </Card>

        <Card className="p-5">
          <SectionTitle
            title="人设提取"
            action={
              <div className="flex flex-wrap gap-2">
                <button onClick={() => setShowProfileExtract(!showProfileExtract)} className="rounded-lg border border-[#d9cfbd] bg-white px-4 py-2 text-sm">
                  {showProfileExtract ? "隐藏提取区" : "展开提取区"}
                </button>
                <button
                  onClick={() => {
                    if (!showProfileExtract) {
                      setShowProfileExtract(true);
                      return;
                    }
                    void extractProfile();
                  }}
                  disabled={profileLoading}
                  className="rounded-lg bg-ink px-4 py-2 text-sm text-white disabled:bg-stone-300"
                >
                  {profileLoading ? "提取中" : "提取人设"}
                </button>
              </div>
            }
          />
          {!showProfileExtract ? (
            <div className="grid gap-3 md:grid-cols-4">
              <Info label="当前语气" value={(profile ?? defaultCreatorProfile).tone} />
              <Info label="目标受众" value={(profile ?? defaultCreatorProfile).audience} />
              <Info label="结构偏好" value={(profile ?? defaultCreatorProfile).structurePreference} />
              <Info label="文风关键词" value={(profile ?? defaultCreatorProfile).styleKeywords.slice(0, 5).join("、")} />
            </div>
          ) : (
            <>
              <div className="grid gap-3 lg:grid-cols-3">
                {styleSamples.map((sample, index) => (
                  <label key={index} className="block">
                    <span className="mb-1 block text-xs text-moss">文章样本 {index + 1}</span>
                    <textarea
                      value={sample}
                      onChange={(event) => updateSample(index, event.target.value)}
                      placeholder="粘贴一篇代表你文风的文章，建议 500 字以上。"
                      className="h-36 w-full rounded-lg border border-[#d9cfbd] bg-white p-3 text-sm leading-6 outline-none"
                    />
                  </label>
                ))}
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-4">
                <Info label="语气" value={(profile ?? defaultCreatorProfile).tone} />
                <Info label="目标受众" value={(profile ?? defaultCreatorProfile).audience} />
                <Info label="结构偏好" value={(profile ?? defaultCreatorProfile).structurePreference} />
                <Info label="禁用表达" value={(profile ?? defaultCreatorProfile).tabooWords.join("、")} />
              </div>
            </>
          )}
        </Card>

        <Card className="p-5">
          <SectionTitle title="多平台生成" action={<button onClick={generateContent} disabled={generateLoading} className="rounded-lg bg-ink px-4 py-2 text-sm text-white disabled:bg-stone-300">{generateLoading ? "生成中" : "生成内容"}</button>} />
          <div className="grid gap-4">
            <div className="grid gap-3 lg:grid-cols-[1fr_360px]">
              <label className="block">
                <span className="mb-1 block text-xs text-moss">主标题 / 内容方向</span>
                <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="可手动输入，也可从右侧选择选题后继续编辑" className="w-full rounded-lg border border-[#d9cfbd] bg-white p-3 text-sm outline-none" />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs text-moss">从选题库选择</span>
                <select value="" onChange={(event) => selectTopicForProduction(event.target.value)} className="w-full rounded-lg border border-[#d9cfbd] bg-white p-3 text-sm outline-none">
                  <option value="">选择已有选题带入</option>
                  {topics.map((topic) => <option key={topic.id} value={topic.id}>{topic.topicCode} · {topic.title}</option>)}
                </select>
              </label>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="lg:col-span-2">
                <span className="mb-1 block text-xs text-moss">发布平台</span>
                <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                  {creatorPlatforms.map((platform) => (
                    <button key={platform.key} onClick={() => togglePlatform(platform.key)} className={`rounded-lg border p-3 text-left text-sm ${sheet.platforms.includes(platform.key) ? "border-ink bg-[#eef1e9]" : "border-[#d9cfbd] bg-white"}`}>
                      <span className="font-semibold">{platform.name}</span>
                      <span className="mt-1 block text-xs text-moss">{platform.hint}</span>
                    </button>
                  ))}
                </div>
              </div>
              <label className="block lg:col-span-2">
                <span className="mb-1 block text-xs text-moss">选择内容模板（SOP）</span>
                <select value={selectedTemplate?.id ?? ""} onChange={(event) => setSelectedTemplateId(event.target.value)} className="w-full rounded-lg border border-[#d9cfbd] bg-white p-3 text-sm outline-none">
                  {normalizedTemplates.map((template) => <option key={template.id} value={template.id}>{template.name} · {template.category}</option>)}
                </select>
              </label>
              {selectedTemplate && (
                <div className="grid gap-3 lg:col-span-2 xl:grid-cols-4">
                  <Info label="人设卡" value={`${selectedTemplate.personaCard.identity}｜${selectedTemplate.personaCard.domain}｜${selectedTemplate.personaCard.tone}`} />
                  <Info label="选题卡" value={`${selectedTemplate.topicCard.titleRule}；${selectedTemplate.topicCard.ctaRule}`} />
                  <Info label="内容 SOP" value={`${selectedTemplate.contentSop.structure}；${selectedTemplate.contentSop.lengthRequirement}`} />
                  <Info label="平台要求" value={sheet.platforms.map((platform) => `${creatorPlatformName(platform)}：${selectedTemplate.platformRequirements[platform]}`).join("；")} />
                </div>
              )}
              <div className="rounded-lg border border-[#e3dccd] bg-[#fbf8f1] p-4 lg:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="font-semibold">内容生产单（选填）</h4>
                    <p className="mt-1 text-xs text-moss">用于覆盖或补充 SOP 模板。收起时，AI 只使用主标题、人设画像、发布平台和所选内容模板。</p>
                  </div>
                  <button onClick={() => setShowProductionSheet(!showProductionSheet)} className="rounded-lg border border-[#d9cfbd] bg-white px-3 py-2 text-xs">
                    {showProductionSheet ? "隐藏选填项" : "展开选填项"}
                  </button>
                </div>
                {showProductionSheet && (
                  <div className="mt-4 grid gap-4 lg:grid-cols-2">
                    <label className="block">
                      <span className="mb-1 block text-xs text-moss">目标读者（选填）</span>
                      <input value={sheet.targetReader} onChange={(event) => updateProductionSheet({ targetReader: event.target.value })} className="w-full rounded-lg border border-[#d9cfbd] bg-white p-3 text-sm outline-none" />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs text-moss">内容类型（选填）</span>
                      <select value={sheet.contentType} onChange={(event) => updateProductionSheet({ contentType: event.target.value })} className="w-full rounded-lg border border-[#d9cfbd] bg-white p-3 text-sm outline-none">
                        {["经验方法", "观点评论", "知识科普", "案例故事", "产品介绍", "活动传播"].map((item) => <option key={item}>{item}</option>)}
                      </select>
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs text-moss">内容目标（选填）</span>
                      <input value={sheet.contentGoal} onChange={(event) => updateProductionSheet({ contentGoal: event.target.value })} className="w-full rounded-lg border border-[#d9cfbd] bg-white p-3 text-sm outline-none" />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs text-moss">CTA（选填）</span>
                      <input value={sheet.cta} onChange={(event) => updateProductionSheet({ cta: event.target.value })} className="w-full rounded-lg border border-[#d9cfbd] bg-white p-3 text-sm outline-none" />
                    </label>
                    <label className="block lg:col-span-2">
                      <span className="mb-1 block text-xs text-moss">内容要点 / 关键提示词（选填）</span>
                      <textarea
                        value={contentBriefValue}
                        onChange={(event) => updateProductionSheet({ contentBrief: event.target.value, corePoint: event.target.value, evidenceMaterials: "", keyPrompts: "" })}
                        placeholder="例如：\n核心观点：一次专业观点需要按不同平台重构。\n证据素材：个人经验、平台观察、用户反馈。\n关键提示词：平台运营、收藏、行动建议。"
                        className="h-36 w-full rounded-lg border border-[#d9cfbd] bg-white p-3 text-sm leading-6 outline-none"
                      />
                    </label>
                    <div className="rounded-lg border border-[#e3dccd] bg-white p-4 lg:col-span-2">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold">参考资料</p>
                      <p className="mt-1 text-xs text-moss">支持图片、PDF、PPT、Word、Excel 等资料；MVP 先保存资料名称与说明，AI 按说明和文件清单工作。</p>
                    </div>
                    <label className="cursor-pointer rounded-lg bg-ink px-3 py-2 text-sm text-white">
                      添加资料
                      <input
                        type="file"
                        multiple
                        accept="image/*,.pdf,.ppt,.pptx,.doc,.docx,.xls,.xlsx,.csv,.txt,.md"
                        onChange={(event) => { addReferenceAssets(event.target.files); event.currentTarget.value = ""; }}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <textarea
                    value={sheet.referenceNotes}
                    onChange={(event) => updateProductionSheet({ referenceNotes: event.target.value })}
                    placeholder="填写资料摘要、引用要求、图片使用说明、必须保留的数据或不能使用的边界。"
                    className="mb-3 h-24 w-full rounded-lg border border-[#d9cfbd] bg-[#fbf8f1] p-3 text-sm leading-6 outline-none"
                  />
                  <div className="space-y-2">
                    {(sheet.referenceAssets ?? []).map((asset) => (
                      <div key={asset.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#e3dccd] bg-[#fbf8f1] px-3 py-2 text-sm">
                        <span className="font-medium">{asset.name}</span>
                        <span className="text-xs text-moss">{asset.type} · {formatFileSize(asset.size)}</span>
                        <button onClick={() => removeReferenceAsset(asset.id)} className="rounded border border-red-100 bg-red-50 px-2 py-1 text-xs text-red-700">移除</button>
                      </div>
                    ))}
                    {(sheet.referenceAssets ?? []).length === 0 && <div className="rounded-lg border border-dashed border-[#d9cfbd] bg-[#fbf8f1] p-4 text-center text-xs text-moss">暂无参考资料，可上传本地文件或先填写资料说明。</div>}
                  </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          {error && <p className="mt-4 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          {notice && <p className="mt-4 rounded-lg border border-emerald-100 bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</p>}
        </Card>

        <Card className="p-5">
          <SectionTitle title="生产内容编辑" action={results.length > 0 ? <button onClick={saveDraftToHistory} className="rounded-lg border border-[#d9cfbd] bg-white px-3 py-2 text-sm">保存草稿</button> : undefined} />
          {results.length > 0 ? (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {results.map((item) => (
                  <button key={item.platform} onClick={() => setActivePlatform(item.platform)} className={`rounded-lg px-3 py-2 text-sm ${activePlatform === item.platform ? "bg-ink text-white" : "border border-[#d9cfbd] bg-white"}`}>
                    {creatorPlatformName(item.platform)}
                  </button>
                ))}
              </div>
              {activeContent && (
                <div className="space-y-3">
                  <input
                    value={activeContent.title}
                    onChange={(event) => setResults((current) => current.map((item) => item.platform === activeContent.platform ? { ...item, title: event.target.value } : item))}
                    className="w-full rounded-lg border border-[#d9cfbd] bg-white p-3 text-base font-semibold outline-none"
                  />
                  <CreatorEditor content={activeContent.markdown} onChange={(value) => updatePlatformContent(activeContent.platform, value)} />
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-[#d9cfbd] bg-white p-8 text-center text-sm text-moss">先提取人设或使用默认人设，再输入标题生成公众号、小红书、知乎内容草稿。</div>
          )}
        </Card>

        <Card className="p-5">
          <SectionTitle title="合规质检与导出" />
          {activeContent ? (
            <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
              <div className="space-y-3">
                <div className="grid gap-3 md:grid-cols-4">
                  <Info label="平台" value={creatorPlatformName(activeContent.platform)} />
                  <Info label="字数" value={`${activeContent.qualityReport.wordCount}`} />
                  <Info label="质检结果" value={activeContent.qualityReport.passed ? "通过" : "需优化"} />
                  <Info label="敏感词" value={activeContent.qualityReport.sensitiveWords.join("、") || "未发现"} />
                </div>
                <div className="rounded-lg border border-[#e3dccd] bg-white p-4 text-sm text-moss">
                  <p className="font-semibold text-ink">质检提示</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5">
                    {[...activeContent.qualityReport.warnings, ...activeContent.qualityReport.suggestions].map((item) => <li key={item}>{item}</li>)}
                    {activeContent.qualityReport.warnings.length === 0 && activeContent.qualityReport.suggestions.length === 0 && <li>当前内容未触发基础风险规则。</li>}
                  </ul>
                </div>
              </div>
              <div className="flex min-w-44 flex-col gap-2">
                <button onClick={runActiveQuality} className="rounded-lg border border-[#d9cfbd] bg-white px-4 py-2 text-sm">运行质检</button>
                <button onClick={copyActiveContent} className="rounded-lg border border-[#d9cfbd] bg-white px-4 py-2 text-sm">复制内容</button>
                <button onClick={exportActiveMarkdown} className="rounded-lg bg-ink px-4 py-2 text-sm text-white">导出 Markdown</button>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-[#d9cfbd] bg-white p-8 text-center text-sm text-moss">暂无可质检内容。</div>
          )}
        </Card>
      </div>

      <aside className="space-y-5">
        <Card className="p-5">
          <div className="mb-4 flex items-start justify-between gap-3">
            <button onClick={() => setShowProfileSummary(!showProfileSummary)} className="min-w-0 flex-1 text-left">
              <h2 className="text-lg font-semibold text-ink">人设画像摘要</h2>
              <p className="mt-1 line-clamp-2 text-xs text-moss">{(profile ?? defaultCreatorProfile).tone} · {(profile ?? defaultCreatorProfile).styleKeywords.slice(0, 3).join("、")}</p>
            </button>
            <button onClick={() => setShowProfileSummary(!showProfileSummary)} className="rounded-lg border border-[#d9cfbd] bg-white px-3 py-2 text-xs">
              {showProfileSummary ? "收起" : "展开"}
            </button>
          </div>
          {showProfileSummary && (
            <div className="mb-4 flex flex-wrap gap-2">
              <button onClick={() => setProfilePanel((current) => current === "edit" ? "summary" : "edit")} className={`rounded-lg border px-3 py-2 text-xs ${profilePanel === "edit" ? "border-ink bg-ink text-white" : "border-[#d9cfbd] bg-white"}`}>编辑画像</button>
              <button onClick={() => setProfilePanel((current) => current === "history" ? "summary" : "history")} className={`rounded-lg border px-3 py-2 text-xs ${profilePanel === "history" ? "border-ink bg-ink text-white" : "border-[#d9cfbd] bg-white"}`}>历史画像</button>
              <button onClick={() => { setProfile(null); setProfilePanel("summary"); setNotice("已清空本地人设画像，可重新提取中文版。"); }} className="rounded-lg border border-[#d9cfbd] bg-white px-3 py-2 text-xs">清空画像</button>
            </div>
          )}
          {!showProfileSummary ? (
            <div className="rounded-lg border border-dashed border-[#d9cfbd] bg-white p-4 text-sm text-moss">
              点击展开查看完整画像、编辑画像或调用历史画像。
            </div>
          ) : profilePanel === "edit" ? (
            <div className="space-y-3 text-sm">
              <label className="block">
                <span className="mb-1 block text-xs text-moss">语气</span>
                <textarea value={(profile ?? defaultCreatorProfile).tone} onChange={(event) => updateProfileDraft({ tone: event.target.value })} className="h-20 w-full rounded-lg border border-[#d9cfbd] bg-white p-2 text-sm leading-6 outline-none" />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs text-moss">受众</span>
                <textarea value={(profile ?? defaultCreatorProfile).audience} onChange={(event) => updateProfileDraft({ audience: event.target.value })} className="h-20 w-full rounded-lg border border-[#d9cfbd] bg-white p-2 text-sm leading-6 outline-none" />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs text-moss">结构偏好</span>
                <textarea value={(profile ?? defaultCreatorProfile).structurePreference} onChange={(event) => updateProfileDraft({ structurePreference: event.target.value })} className="h-20 w-full rounded-lg border border-[#d9cfbd] bg-white p-2 text-sm leading-6 outline-none" />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs text-moss">文风关键词</span>
                <textarea value={(profile ?? defaultCreatorProfile).styleKeywords.join("、")} onChange={(event) => updateProfileList("styleKeywords", event.target.value)} placeholder="用顿号、逗号或换行分隔" className="h-20 w-full rounded-lg border border-[#d9cfbd] bg-white p-2 text-sm leading-6 outline-none" />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs text-moss">禁用表达</span>
                <textarea value={(profile ?? defaultCreatorProfile).tabooWords.join("、")} onChange={(event) => updateProfileList("tabooWords", event.target.value)} placeholder="用顿号、逗号或换行分隔" className="h-20 w-full rounded-lg border border-[#d9cfbd] bg-white p-2 text-sm leading-6 outline-none" />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => { setProfile(profile ?? defaultCreatorProfile); setProfilePanel("summary"); setNotice("手动人设画像已保存，后续 AI 生成会使用这份画像。"); }} className="rounded-lg bg-ink px-3 py-2 text-sm text-white">保存画像</button>
                <button onClick={() => { setProfile(defaultCreatorProfile); setNotice("已载入默认人设画像，可继续手动修改。"); }} className="rounded-lg border border-[#d9cfbd] bg-white px-3 py-2 text-sm">载入默认</button>
              </div>
              <button onClick={saveProfileToHistory} className="w-full rounded-lg border border-[#d9cfbd] bg-white px-3 py-2 text-sm">存入历史画像</button>
              <p className="rounded-lg bg-[#eef1e9] p-3 text-xs text-moss">可通过左侧文章样本提取，也可以在这里直接创造或修改；保存后会写入本地浏览器数据。</p>
            </div>
          ) : profilePanel === "history" ? (
            <div className="max-h-96 space-y-3 overflow-y-auto pr-1 thin-scrollbar">
              {profileHistory.map((item) => (
                <div key={item.id} className="rounded-lg border border-[#e3dccd] bg-white p-3 text-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">{item.title}</p>
                      <p className="mt-1 text-xs text-moss">{item.createdAt}</p>
                    </div>
                    <button onClick={() => deleteProfileHistory(item.id)} className="rounded border border-red-100 bg-red-50 px-2 py-1 text-xs text-red-700">删除</button>
                  </div>
                  <p className="mt-3 whitespace-pre-line text-xs leading-5 text-moss">{item.content}</p>
                  <div className="mt-3 flex flex-wrap gap-2">{item.styleKeywords.map((keyword) => <Badge key={keyword}>{keyword}</Badge>)}</div>
                  <button onClick={() => loadProfileFromHistory(item)} className="mt-3 w-full rounded-lg bg-ink px-3 py-2 text-sm text-white">载入复用</button>
                </div>
              ))}
              {profileHistory.length === 0 && <div className="rounded-lg border border-dashed border-[#d9cfbd] bg-white p-6 text-center text-sm text-moss">暂无历史画像，可先保存当前画像。</div>}
            </div>
          ) : (
            <div className="space-y-3 text-sm">
              <Info label="语气" value={(profile ?? defaultCreatorProfile).tone} />
              <Info label="受众" value={(profile ?? defaultCreatorProfile).audience} />
              <Info label="结构偏好" value={(profile ?? defaultCreatorProfile).structurePreference} />
              <Info label="禁用表达" value={(profile ?? defaultCreatorProfile).tabooWords.join("、") || "暂无"} />
              <div>
                <p className="mb-2 text-xs text-moss">文风关键词</p>
                <div className="flex flex-wrap gap-2">{(profile ?? defaultCreatorProfile).styleKeywords.map((item) => <Badge key={item}>{item}</Badge>)}</div>
              </div>
              <button onClick={saveProfileToHistory} className="w-full rounded-lg border border-[#d9cfbd] bg-white px-3 py-2 text-sm">存入历史画像</button>
            </div>
          )}
        </Card>

        <Card className="p-5">
          {templatePanel === "edit" && editingTemplate ? (
            <div className="space-y-4">
              <SectionTitle
                title="模板编辑页"
                action={<button onClick={() => setTemplatePanel("list")} className="rounded-lg border border-[#d9cfbd] bg-white px-3 py-2 text-xs">返回列表</button>}
              />
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => { setSelectedTemplateId(editingTemplate.id); setNotice("已选择当前内容模板。"); }} className="rounded-lg bg-ink px-3 py-2 text-sm text-white">选择使用</button>
                <button onClick={() => { setNotice("模板修改已保存到本地。"); setTemplatePanel("list"); }} className="rounded-lg border border-[#d9cfbd] bg-white px-3 py-2 text-sm">保存修改</button>
                <button onClick={() => saveTemplateAsCopy(editingTemplate)} className="rounded-lg border border-[#d9cfbd] bg-white px-3 py-2 text-sm">另存为新</button>
                <button onClick={() => deleteTemplate(editingTemplate)} className="rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-700">删除模板</button>
              </div>
              <div className="space-y-3 text-sm">
                <label className="block"><span className="mb-1 block text-xs text-moss">模板名称</span><input value={editingTemplate.name} onChange={(event) => patchTemplate(editingTemplate.id, { name: event.target.value })} className="w-full rounded-lg border border-[#d9cfbd] bg-white p-2 outline-none" /></label>
                <label className="block"><span className="mb-1 block text-xs text-moss">版本</span><input value={editingTemplate.version} onChange={(event) => patchTemplate(editingTemplate.id, { version: event.target.value })} className="w-full rounded-lg border border-[#d9cfbd] bg-white p-2 outline-none" /></label>
                <label className="block"><span className="mb-1 block text-xs text-moss">适用范围</span><textarea value={editingTemplate.scope} onChange={(event) => patchTemplate(editingTemplate.id, { scope: event.target.value })} className="h-20 w-full rounded-lg border border-[#d9cfbd] bg-white p-2 leading-6 outline-none" /></label>
                <label className="block"><span className="mb-1 block text-xs text-moss">默认平台</span><textarea value={joinLines(editingTemplate.defaultPlatforms ?? [])} onChange={(event) => patchTemplate(editingTemplate.id, { defaultPlatforms: splitLines(event.target.value) })} className="h-20 w-full rounded-lg border border-[#d9cfbd] bg-white p-2 leading-6 outline-none" /></label>
                <label className="block"><span className="mb-1 block text-xs text-moss">默认受众</span><textarea value={editingTemplate.defaultAudience} onChange={(event) => patchTemplate(editingTemplate.id, { defaultAudience: event.target.value })} className="h-20 w-full rounded-lg border border-[#d9cfbd] bg-white p-2 leading-6 outline-none" /></label>
                <label className="block"><span className="mb-1 block text-xs text-moss">结构</span><textarea value={joinLines(editingTemplate.articleStructure ?? [])} onChange={(event) => patchTemplate(editingTemplate.id, { articleStructure: splitLines(event.target.value) })} className="h-36 w-full rounded-lg border border-[#d9cfbd] bg-white p-2 leading-6 outline-none" /></label>
                <label className="block"><span className="mb-1 block text-xs text-moss">表达规则</span><textarea value={joinLines(editingTemplate.expressionRules ?? [])} onChange={(event) => patchTemplate(editingTemplate.id, { expressionRules: splitLines(event.target.value) })} className="h-32 w-full rounded-lg border border-[#d9cfbd] bg-white p-2 leading-6 outline-none" /></label>
                <label className="block"><span className="mb-1 block text-xs text-moss">禁用表达</span><textarea value={joinLines(editingTemplate.forbiddenExpressions ?? [])} onChange={(event) => patchTemplate(editingTemplate.id, { forbiddenExpressions: splitLines(event.target.value) })} className="h-28 w-full rounded-lg border border-[#d9cfbd] bg-white p-2 leading-6 outline-none" /></label>
                <label className="block"><span className="mb-1 block text-xs text-moss">必做质检</span><textarea value={joinLines(editingTemplate.requiredQualityChecks ?? [])} onChange={(event) => patchTemplate(editingTemplate.id, { requiredQualityChecks: splitLines(event.target.value) })} className="h-28 w-full rounded-lg border border-[#d9cfbd] bg-white p-2 leading-6 outline-none" /></label>
                <div className="rounded-lg border border-[#e3dccd] bg-white p-3">
                  <p className="mb-3 font-semibold">人设卡</p>
                  <label className="block"><span className="mb-1 block text-xs text-moss">身份</span><input value={editingTemplate.personaCard.identity} onChange={(event) => patchTemplateSection(editingTemplate.id, "personaCard", { identity: event.target.value })} className="w-full rounded-lg border border-[#d9cfbd] p-2 outline-none" /></label>
                  <label className="mt-2 block"><span className="mb-1 block text-xs text-moss">专业领域</span><input value={editingTemplate.personaCard.domain} onChange={(event) => patchTemplateSection(editingTemplate.id, "personaCard", { domain: event.target.value })} className="w-full rounded-lg border border-[#d9cfbd] p-2 outline-none" /></label>
                  <label className="mt-2 block"><span className="mb-1 block text-xs text-moss">价值观</span><textarea value={editingTemplate.personaCard.values} onChange={(event) => patchTemplateSection(editingTemplate.id, "personaCard", { values: event.target.value })} className="h-20 w-full rounded-lg border border-[#d9cfbd] p-2 outline-none" /></label>
                  <label className="mt-2 block"><span className="mb-1 block text-xs text-moss">语气</span><textarea value={editingTemplate.personaCard.tone} onChange={(event) => patchTemplateSection(editingTemplate.id, "personaCard", { tone: event.target.value })} className="h-20 w-full rounded-lg border border-[#d9cfbd] p-2 outline-none" /></label>
                  <label className="mt-2 block"><span className="mb-1 block text-xs text-moss">常用表达</span><textarea value={editingTemplate.personaCard.commonExpressions} onChange={(event) => patchTemplateSection(editingTemplate.id, "personaCard", { commonExpressions: event.target.value })} className="h-20 w-full rounded-lg border border-[#d9cfbd] p-2 outline-none" /></label>
                  <label className="mt-2 block"><span className="mb-1 block text-xs text-moss">禁用表达</span><textarea value={editingTemplate.personaCard.forbiddenExpressions} onChange={(event) => patchTemplateSection(editingTemplate.id, "personaCard", { forbiddenExpressions: event.target.value })} className="h-20 w-full rounded-lg border border-[#d9cfbd] p-2 outline-none" /></label>
                </div>
                <div className="rounded-lg border border-[#e3dccd] bg-white p-3">
                  <p className="mb-3 font-semibold">选题卡</p>
                  <label className="block"><span className="mb-1 block text-xs text-moss">标题规则</span><textarea value={editingTemplate.topicCard.titleRule} onChange={(event) => patchTemplateSection(editingTemplate.id, "topicCard", { titleRule: event.target.value })} className="h-20 w-full rounded-lg border border-[#d9cfbd] p-2 outline-none" /></label>
                  <label className="mt-2 block"><span className="mb-1 block text-xs text-moss">核心观点规则</span><textarea value={editingTemplate.topicCard.corePointRule} onChange={(event) => patchTemplateSection(editingTemplate.id, "topicCard", { corePointRule: event.target.value })} className="h-20 w-full rounded-lg border border-[#d9cfbd] p-2 outline-none" /></label>
                  <label className="mt-2 block"><span className="mb-1 block text-xs text-moss">目标读者规则</span><textarea value={editingTemplate.topicCard.targetReaderRule} onChange={(event) => patchTemplateSection(editingTemplate.id, "topicCard", { targetReaderRule: event.target.value })} className="h-20 w-full rounded-lg border border-[#d9cfbd] p-2 outline-none" /></label>
                  <label className="mt-2 block"><span className="mb-1 block text-xs text-moss">内容目标规则</span><textarea value={editingTemplate.topicCard.goalRule} onChange={(event) => patchTemplateSection(editingTemplate.id, "topicCard", { goalRule: event.target.value })} className="h-20 w-full rounded-lg border border-[#d9cfbd] p-2 outline-none" /></label>
                  <label className="mt-2 block"><span className="mb-1 block text-xs text-moss">证据素材规则</span><textarea value={editingTemplate.topicCard.evidenceRule} onChange={(event) => patchTemplateSection(editingTemplate.id, "topicCard", { evidenceRule: event.target.value })} className="h-20 w-full rounded-lg border border-[#d9cfbd] p-2 outline-none" /></label>
                  <label className="mt-2 block"><span className="mb-1 block text-xs text-moss">CTA 规则</span><textarea value={editingTemplate.topicCard.ctaRule} onChange={(event) => patchTemplateSection(editingTemplate.id, "topicCard", { ctaRule: event.target.value })} className="h-20 w-full rounded-lg border border-[#d9cfbd] p-2 outline-none" /></label>
                </div>
                <div className="rounded-lg border border-[#e3dccd] bg-white p-3">
                  <p className="mb-3 font-semibold">内容 SOP</p>
                  <label className="mt-2 block"><span className="mb-1 block text-xs text-moss">内容结构</span><textarea value={editingTemplate.contentSop.structure} onChange={(event) => patchTemplateSection(editingTemplate.id, "contentSop", { structure: event.target.value })} className="h-24 w-full rounded-lg border border-[#d9cfbd] p-2 outline-none" /></label>
                  <label className="mt-2 block"><span className="mb-1 block text-xs text-moss">段落任务</span><textarea value={editingTemplate.contentSop.paragraphTasks} onChange={(event) => patchTemplateSection(editingTemplate.id, "contentSop", { paragraphTasks: event.target.value })} className="h-24 w-full rounded-lg border border-[#d9cfbd] p-2 outline-none" /></label>
                  <label className="mt-2 block"><span className="mb-1 block text-xs text-moss">篇幅要求</span><textarea value={editingTemplate.contentSop.lengthRequirement} onChange={(event) => patchTemplateSection(editingTemplate.id, "contentSop", { lengthRequirement: event.target.value })} className="h-20 w-full rounded-lg border border-[#d9cfbd] p-2 outline-none" /></label>
                  <label className="mt-2 block"><span className="mb-1 block text-xs text-moss">平台适配规则</span><textarea value={editingTemplate.contentSop.adaptationRules} onChange={(event) => patchTemplateSection(editingTemplate.id, "contentSop", { adaptationRules: event.target.value })} className="h-24 w-full rounded-lg border border-[#d9cfbd] p-2 outline-none" /></label>
                  <label className="mt-2 block"><span className="mb-1 block text-xs text-moss">质检标准</span><textarea value={editingTemplate.contentSop.qualityStandards} onChange={(event) => patchTemplateSection(editingTemplate.id, "contentSop", { qualityStandards: event.target.value })} className="h-24 w-full rounded-lg border border-[#d9cfbd] p-2 outline-none" /></label>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <label className="block"><span className="mb-1 block text-xs text-moss">建议最少字数</span><input type="number" value={editingTemplate.rules.minLength ?? ""} onChange={(event) => patchTemplate(editingTemplate.id, { rules: { ...editingTemplate.rules, minLength: event.target.value ? Number(event.target.value) : undefined } })} className="w-full rounded-lg border border-[#d9cfbd] p-2 outline-none" /></label>
                    <label className="block"><span className="mb-1 block text-xs text-moss">建议最多字数</span><input type="number" value={editingTemplate.rules.maxLength ?? ""} onChange={(event) => patchTemplate(editingTemplate.id, { rules: { ...editingTemplate.rules, maxLength: event.target.value ? Number(event.target.value) : undefined } })} className="w-full rounded-lg border border-[#d9cfbd] p-2 outline-none" /></label>
                  </div>
                </div>
                <div className="rounded-lg border border-[#e3dccd] bg-white p-3">
                  <p className="mb-3 font-semibold">平台要求</p>
                  {creatorPlatforms.map((platform) => <label key={platform.key} className="mt-2 block"><span className="mb-1 block text-xs text-moss">{platform.name}</span><textarea value={editingTemplate.platformRequirements[platform.key]} onChange={(event) => patchTemplateSection(editingTemplate.id, "platformRequirements", { [platform.key]: event.target.value } as Partial<Record<CreatorPlatformKey, string>>)} className="h-20 w-full rounded-lg border border-[#d9cfbd] p-2 outline-none" /></label>)}
                </div>
              </div>
            </div>
          ) : (
            <>
              <SectionTitle title="内容模板（SOP）管理" />
              <div className="mb-4 grid grid-cols-2 gap-2">
                <button onClick={addTemplate} className="rounded-lg bg-ink px-3 py-2 text-sm text-white">新增模板</button>
                <button onClick={exportTemplates} className="rounded-lg border border-[#d9cfbd] bg-white px-3 py-2 text-sm">导出 JSON</button>
                <label className="col-span-2 cursor-pointer rounded-lg border border-[#d9cfbd] bg-white px-3 py-2 text-center text-sm">
                  上传模板 JSON
                  <input type="file" accept="application/json" onChange={(event) => uploadTemplates(event.target.files?.[0] ?? null)} className="hidden" />
                </label>
              </div>
              <div className="space-y-3">
                {normalizedTemplates.map((template) => {
                  const expanded = expandedTemplateId === template.id;
                  return (
                    <div key={template.id} className={`rounded-lg border bg-white text-sm ${selectedTemplate?.id === template.id ? "border-ink" : "border-[#e3dccd]"}`}>
                      <button onClick={() => setExpandedTemplateId(expanded ? null : template.id)} className="w-full p-3 text-left">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-semibold">{template.name}</p>
                            <p className="mt-1 text-xs text-moss">{template.version} · {template.category}</p>
                          </div>
                          <div className="flex shrink-0 flex-col items-end gap-1">
                            <Badge>{template.rules.minLength ?? "不限"}-{template.rules.maxLength ?? "不限"} 字</Badge>
                            <span className="text-xs text-moss">{expanded ? "收起" : "展开"}</span>
                          </div>
                        </div>
                      </button>
                      {expanded && (
                        <div className="border-t border-[#e3dccd] px-3 pb-3">
                          <div className="mt-3 space-y-2 text-xs text-moss">
                            <p><span className="font-semibold text-ink">适用范围：</span>{template.scope}</p>
                            <p><span className="font-semibold text-ink">默认平台：</span>{template.defaultPlatforms?.join(" / ")}</p>
                            <p><span className="font-semibold text-ink">默认受众：</span>{template.defaultAudience}</p>
                            <p><span className="font-semibold text-ink">结构：</span>{template.articleStructure?.slice(0, 4).join(" / ")}</p>
                            <p><span className="font-semibold text-ink">必做质检：</span>{template.requiredQualityChecks?.slice(0, 5).join("、")}</p>
                          </div>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <button onClick={() => { setSelectedTemplateId(template.id); setNotice("已选择当前内容模板。"); }} className="rounded bg-ink px-2 py-1 text-xs text-white">选择模板</button>
                            <button onClick={() => editTemplate(template)} className="rounded border border-[#d9cfbd] px-2 py-1 text-xs">编辑</button>
                            <button onClick={() => deleteTemplate(template)} className="rounded border border-red-100 bg-red-50 px-2 py-1 text-xs text-red-700">删除</button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
                {normalizedTemplates.length === 0 && (
                  <div className="rounded-lg border border-dashed border-[#d9cfbd] bg-white p-6 text-center text-sm text-moss">暂无内容模板</div>
                )}
              </div>
            </>
          )}
        </Card>

        <Card className="p-5">
          <SectionTitle title="历史生成记录" />
          <input value={historySearch} onChange={(event) => setHistorySearch(event.target.value)} placeholder="搜索标题或平台" className="mb-3 w-full rounded-lg border border-[#d9cfbd] bg-white p-2 text-sm outline-none" />
          <div className="max-h-80 space-y-2 overflow-y-auto pr-1 thin-scrollbar">
            {filteredHistory.map((record) => {
              const expanded = expandedHistoryId === record.id;
              return (
                <div key={record.id} className="rounded-lg border border-[#e3dccd] bg-white text-sm">
                  <button onClick={() => setExpandedHistoryId(expanded ? null : record.id)} className="w-full p-3 text-left hover:border-ink">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold">{record.title}</p>
                        <p className="mt-1 text-xs text-moss">{record.createdAt}</p>
                      </div>
                      <span className="shrink-0 text-xs text-moss">{expanded ? "收起" : "展开"}</span>
                    </div>
                  </button>
                  {expanded && (
                    <div className="border-t border-[#e3dccd] px-3 pb-3">
                      <p className="mt-3 text-xs text-moss">平台：{record.platforms.map(creatorPlatformName).join("、")}</p>
                      <p className="mt-2 text-xs text-moss">内容数：{record.results.length} 条</p>
                      <div className="mt-3 space-y-2">
                        {record.results.slice(0, 3).map((item) => (
                          <div key={`${record.id}-${item.platform}`} className="rounded bg-[#fbf8f1] px-2 py-1 text-xs">
                            <span className="font-semibold">{creatorPlatformName(item.platform)}：</span>{item.title}
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 grid gap-2">
                        <button onClick={() => loadHistory(record)} className="w-full rounded-lg bg-ink px-3 py-2 text-sm text-white">载入继续编辑</button>
                        <button onClick={() => importHistoryToPublish(record)} className="w-full rounded-lg border border-[#b9c7a7] bg-[#eef3e7] px-3 py-2 text-sm text-ink">导入发布管理</button>
                        <button onClick={() => deleteHistoryRecord(record)} className="w-full rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-700">删除记录</button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            {filteredHistory.length === 0 && <div className="rounded-lg border border-dashed border-[#d9cfbd] bg-white p-6 text-center text-sm text-moss">暂无历史记录</div>}
          </div>
        </Card>
      </aside>
    </div>
  );
}

function Board({ contents, open, moveContent, setActive }: { contents: Content[]; open: (id: string) => void; moveContent: (id: string, status: BoardStatus) => void; setActive: (tab: string) => void }) {
  const [dragId, setDragId] = useState<string | null>(null);
  const blocked = contents.filter((item) => item.medicalReview === "需修改" || item.complianceReview === "需修改").length;
  function nextStatusOf(status: BoardStatus) {
    const index = boardStatuses.indexOf(status);
    return index >= 0 ? boardStatuses[index + 1] : undefined;
  }

  function actionLabel(item: Content) {
    if (item.status === "制作中") return "提交发布审核";
    if (item.status === "发布审核") return "确认审核通过并排期";
    if (item.status === "已排期") return "确认已发布";
    if (item.status === "已发布") return "进入复盘";
    return "";
  }

  function actionDisabled(item: Content) {
    return item.status === "发布审核" && (item.medicalReview !== "已通过" || item.complianceReview !== "已通过");
  }

  function actionTip(item: Content) {
    if (item.status === "发布审核") return item.medicalReview === "已通过" && item.complianceReview === "已通过" ? "双审已通过，可人工确认进入排期。" : "需医学审核和合规审核均通过。";
    if (item.status === "已排期") return "发布后点击确认，系统会写入实际发布时间和默认发布链接。";
    if (item.status === "已发布") return "发布数据回收后，可进入复盘。";
    return "完成当前生产后，提交到发布审核。";
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-4">
        {[
          ["内容总数", contents.length],
          ["审核卡点", blocked],
          ["已排期", contents.filter((item) => item.status === "已排期").length],
          ["已发布/复盘", contents.filter((item) => item.status === "已发布" || item.status === "已复盘").length]
        ].map(([label, value]) => <Card key={label} className="p-4"><p className="text-sm text-moss">{label}</p><p className="mt-3 text-2xl font-bold">{value}</p></Card>)}
      </div>
      <Card className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold">内容看板聚焦生命周期管理</h3>
            <p className="mt-1 text-sm text-moss">按制作中 → 发布审核 → 已排期 → 已发布 → 已复盘逐步流转。发布审核需双审通过后人工确认排期，已排期需人工确认发布。</p>
          </div>
          <Badge>内容主卡视图</Badge>
        </div>
      </Card>
      <div className="flex gap-3 overflow-x-auto pb-3 thin-scrollbar">
        {boardStatuses.map((status) => (
          <div key={status} onDragOver={(e) => e.preventDefault()} onDrop={() => dragId && moveContent(dragId, status)} className="w-72 shrink-0">
            <div className="mb-2 rounded-lg border border-[#d9cfbd] bg-[#fbf8f1] px-3 py-2 font-semibold">{status} <span className="text-sm text-moss">{contents.filter((item) => item.status === status).length}</span></div>
            <div className="space-y-3">
              {contents.filter((item) => item.status === status).map((item) => (
                <Card key={item.id} className="cursor-grab p-3" draggable onDragStart={() => setDragId(item.id)}>
                  <p className="mb-2 font-mono text-xs text-moss">{item.topicCode}</p>
                  <button onClick={() => open(item.id)} className="text-left font-semibold">{item.title}</button>
                  <p className="mt-2 text-sm text-moss">{item.type} · {item.platforms.join("、")} · {item.owner}</p>
                  <p className="mt-1 text-xs text-moss">发布日期：{item.publishDate} · 当前阶段：{item.status}</p>
                  <div className="mt-2 flex flex-wrap gap-1"><Badge>{item.priority}</Badge><Badge>{item.medicalReview}</Badge><Badge>{item.complianceReview}</Badge>{item.riskTags.slice(0, 1).map((tag) => <Badge key={tag}>{tag}</Badge>)}</div>
                  <div className="mt-3 h-2 rounded-full bg-[#e8dfce]"><div className="h-2 rounded-full bg-gold" style={{ width: `${item.progress}%` }} /></div>
                  {item.status === "制作中" && <button onClick={() => setActive("生产车间")} className="mt-3 rounded border border-[#d9cfbd] bg-white px-2 py-1 text-xs">到生产车间查看 SOP</button>}
                  {nextStatusOf(item.status) && (
                    <div className="mt-3 rounded-lg border border-[#e3dccd] bg-[#fbf8f1] p-2">
                      <p className="mb-2 text-xs text-moss">{actionTip(item)}</p>
                      <button
                        onClick={() => {
                          const next = nextStatusOf(item.status);
                          if (next) moveContent(item.id, next);
                        }}
                        disabled={actionDisabled(item)}
                        className="w-full rounded bg-ink px-2 py-1.5 text-xs text-white disabled:bg-stone-300"
                      >
                        {actionLabel(item)}
                      </button>
                    </div>
                  )}
                </Card>
              ))}
              {contents.filter((item) => item.status === status).length === 0 && (
                <div className="rounded-lg border border-dashed border-[#d9cfbd] bg-white p-4 text-center text-xs text-moss">暂无内容</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PublishCenter({
  tasks,
  records,
  view,
  setView,
  calendarView,
  setCalendarView,
  openTask,
  addTask,
  updateTask,
  deleteTask,
  runQuality,
  submitReview,
  approve,
  reject,
  publish,
  retry,
  exportCsv
}: {
  tasks: PublishTask[];
  records: PublishRecord[];
  view: "发布日历" | "发布车间" | "账号管理" | "发布记录";
  setView: (view: "发布日历" | "发布车间" | "账号管理" | "发布记录") => void;
  calendarView: "月历" | "列表";
  setCalendarView: (view: "月历" | "列表") => void;
  openTask: (id: string) => void;
  addTask: (sourceId?: string) => void;
  updateTask: (id: string, patch: Partial<PublishTask>) => void;
  deleteTask: (taskId: string) => void;
  runQuality: (taskId: string) => void;
  submitReview: (taskId: string) => void;
  approve: (taskId: string) => void;
  reject: (taskId: string) => void;
  publish: (taskId: string) => void;
  retry: (taskId: string) => void;
  exportCsv: () => void;
}) {
  const [platform, setPlatform] = useState("全部");
  const [status, setStatus] = useState("全部");
  const [owner, setOwner] = useState("全部");
  const owners = Array.from(new Set(tasks.map((task) => task.owner)));
  const filtered = tasks
    .filter((task) => platform === "全部" || task.versions.some((version) => version.platform === platform))
    .filter((task) => status === "全部" || task.status === status || task.versions.some((version) => version.publishStatus === status))
    .filter((task) => owner === "全部" || task.owner === owner);
  const days = Array.from({ length: 31 }, (_, index) => `2026-08-${String(index + 1).padStart(2, "0")}`);
  const SeptemberDays = Array.from({ length: 7 }, (_, index) => `2026-09-${String(index + 1).padStart(2, "0")}`);
  const calendarDays = [...days, ...SeptemberDays];

  return (
    <div className="space-y-5">
      <Card className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(["发布日历", "发布车间", "账号管理", "发布记录"] as const).map((item) => (
              <button key={item} onClick={() => setView(item)} className={`rounded-lg px-3 py-2 text-sm ${view === item ? "bg-ink text-white" : "border border-[#d9cfbd] bg-white"}`}>{item}</button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => addTask()} className="rounded-lg bg-ink px-3 py-2 text-sm text-white">新增发布任务</button>
            <button onClick={exportCsv} className="rounded-lg border border-[#d9cfbd] bg-white px-3 py-2 text-sm">导出发布 CSV</button>
          </div>
        </div>
      </Card>

      {view === "发布日历" && (
        <Card className="p-5">
          <SectionTitle title="发布日历" action={<div className="rounded-lg border border-[#d9cfbd] bg-white p-1"><button onClick={() => setCalendarView("月历")} className={`rounded px-3 py-1 text-sm ${calendarView === "月历" ? "bg-ink text-white" : ""}`}>月历</button><button onClick={() => setCalendarView("列表")} className={`rounded px-3 py-1 text-sm ${calendarView === "列表" ? "bg-ink text-white" : ""}`}>列表</button></div>} />
          <div className="mb-4 grid gap-3 md:grid-cols-3">
            <Filter value={platform} setValue={setPlatform} options={["全部", ...publishPlatforms]} />
            <Filter value={status} setValue={setStatus} options={["全部", ...publishStatuses]} />
            <Filter value={owner} setValue={setOwner} options={["全部", ...owners]} />
          </div>
          {calendarView === "月历" ? (
            <div className="grid grid-cols-2 gap-2 md:grid-cols-7">
              {calendarDays.map((day) => (
                <button key={day} onClick={() => addTask()} className="min-h-32 rounded-lg border border-[#e3dccd] bg-white p-2 text-left">
                  <p className="text-xs text-moss">{day.slice(5)}</p>
                  {filtered.flatMap((task) => task.versions.filter((version) => version.planTime.startsWith(day)).map((version) => ({ task, version }))).map(({ task, version }) => (
                    <span key={`${task.id}-${version.id}`} onClick={(event) => { event.stopPropagation(); openTask(task.id); }} className="mt-2 block rounded px-2 py-1 text-xs text-white" style={{ background: publishPlatformColors[version.platform] }}>{version.platform} · {task.title.slice(0, 8)} · {version.publishStatus}</span>
                  ))}
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.flatMap((task) => task.versions.map((version) => ({ task, version }))).sort((a, b) => a.version.planTime.localeCompare(b.version.planTime)).map(({ task, version }) => (
                <div key={`${task.id}-${version.id}`} className="grid gap-3 rounded-lg border border-[#e3dccd] bg-white p-3 md:grid-cols-[150px_90px_1fr_100px_120px]">
                  <span>{version.planTime}</span>
                  <Badge>{version.platform}</Badge>
                  <button onClick={() => openTask(task.id)} className="text-left font-semibold">{task.title}</button>
                  <span>{task.owner}</span>
                  <Badge>{version.publishStatus}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {view === "发布车间" && (
        <div className="flex gap-3 overflow-x-auto pb-3 thin-scrollbar">
          {publishStatuses.map((column) => (
            <div key={column} className="w-72 shrink-0">
              <div className="mb-2 rounded-lg border border-[#d9cfbd] bg-[#fbf8f1] px-3 py-2 font-semibold">{column} <span className="text-sm text-moss">{filtered.filter((task) => task.status === column).length}</span></div>
              <div className="space-y-3">
                {filtered.filter((task) => task.status === column).map((task) => (
                  <Card key={task.id} className="p-3">
                    <div className="mb-3 aspect-[16/9] rounded-lg bg-[#eef1e9] p-3 text-xs text-moss">{task.cover || "封面待补充"}</div>
                    <button onClick={() => openTask(task.id)} className="text-left font-semibold">{task.title}</button>
                    <p className="mt-2 text-sm text-moss">{task.versions.map((version) => version.platform).join("、")} · {task.owner}</p>
                    <p className="mt-1 text-xs text-moss">计划：{task.versions[0]?.planTime || "待定"}</p>
                    <div className="mt-2 flex flex-wrap gap-1"><Badge>{task.status}</Badge><Badge>{task.versions.some((version) => version.reviewStatus !== "已通过") ? "待审核" : "已通过"}</Badge></div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button onClick={() => openTask(task.id)} className="rounded border border-[#d9cfbd] bg-white px-2 py-1 text-xs">预览/编辑</button>
                      <button onClick={() => runQuality(task.id)} className="rounded border border-[#d9cfbd] bg-white px-2 py-1 text-xs">质检</button>
                      <button onClick={() => submitReview(task.id)} className="rounded border border-[#d9cfbd] bg-white px-2 py-1 text-xs">提交审核</button>
                      <button onClick={() => approve(task.id)} className="rounded border border-[#d9cfbd] bg-white px-2 py-1 text-xs">审核通过</button>
                      <button onClick={() => reject(task.id)} className="rounded border border-[#d9cfbd] bg-white px-2 py-1 text-xs">退回</button>
                      <button onClick={() => updateTask(task.id, { versions: task.versions.map((version) => ({ ...version, publishStatus: "待发布" })) })} className="rounded border border-[#d9cfbd] bg-white px-2 py-1 text-xs">排期</button>
                      <button onClick={() => publish(task.id)} className="rounded bg-ink px-2 py-1 text-xs text-white">发布</button>
                      <button onClick={() => retry(task.id)} className="rounded border border-red-100 bg-red-50 px-2 py-1 text-xs text-red-700">重试</button>
                      <button onClick={() => deleteTask(task.id)} className="rounded border border-red-100 bg-red-50 px-2 py-1 text-xs text-red-700">删除</button>
                    </div>
                  </Card>
                ))}
                {filtered.filter((task) => task.status === column).length === 0 && <div className="rounded-lg border border-dashed border-[#d9cfbd] bg-white p-4 text-center text-xs text-moss">暂无任务</div>}
              </div>
            </div>
          ))}
        </div>
      )}

      {view === "账号管理" && <PublishAccountPage />}
      {view === "发布记录" && <PublishRecordsPage records={records} />}
    </div>
  );
}

function PublishAccountPage() {
  return (
    <Card className="p-5">
      <SectionTitle title="账号管理" />
      <div className="grid gap-3 md:grid-cols-3">
        {publishPlatforms.map((platform) => <Info key={platform} label={platform} value="Mock 账号已启用；MVP 不保存 Token、AppSecret 或密码。" />)}
      </div>
      <div className="mt-4 rounded-lg border border-[#e3dccd] bg-white p-4 text-sm text-moss">
        后续真实平台接入统一放在 PublishAdapter：公众号、小红书、知乎、视频号分别实现授权、素材上传、草稿创建、发布和结果回收。
      </div>
    </Card>
  );
}

function PublishRecordsPage({ records }: { records: PublishRecord[] }) {
  return (
    <Card className="p-5">
      <SectionTitle title="发布记录" />
      <div className="space-y-3">
        {records.map((record) => (
          <div key={record.id} className="grid gap-3 rounded-lg border border-[#e3dccd] bg-white p-3 text-sm md:grid-cols-[1fr_80px_150px_80px]">
            <div><p className="font-semibold">{record.taskTitle}</p><p className="mt-1 text-xs text-moss">{record.link || record.failureReason || "等待结果"}</p></div>
            <Badge>{record.platform}</Badge>
            <span>{record.publishTime}</span>
            <Badge>{record.result}</Badge>
          </div>
        ))}
        {records.length === 0 && <div className="rounded-lg border border-dashed border-[#d9cfbd] bg-white p-8 text-center text-sm text-moss">暂无发布记录</div>}
      </div>
    </Card>
  );
}

function ReviewPage({ contents, trendData, platformData, typeData, updateContent }: { contents: Content[]; trendData: { name: string; 阅读播放: number; 互动: number; 涨粉线索: number }[]; platformData: { name: string; value: number; 互动: number }[]; typeData: { name: string; value: number }[]; updateContent: (id: string, patch: Partial<Content>) => void }) {
  const conclusion = "本月“临床痛点 + 实操清单”类内容收藏率显著高于纯资讯类内容。建议下月提升该类型占比，并围绕肿瘤精准医学、病理送检、NGS 检测等高频问题形成系列内容。";
  const [monthlyReview, setMonthlyReview] = useState(conclusion);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  async function generateMonthlyReview() {
    setAiLoading(true);
    setAiError("");
    try {
      const publishedContents = contents.filter((item) => item.status === "已发布" || item.status === "已复盘");
      const data = await callAi<AiMonthlyReviewResult>({ task: "monthly_review", contents: publishedContents });
      setMonthlyReview([
        data.result.summary,
        ...data.result.suggestions.map((item) => `建议：${item}`),
        ...data.result.nextActions.map((item) => `下月动作：${item}`)
      ].join("\n"));
    } catch (error) {
      setAiError(error instanceof Error ? error.message : "AI 调用失败，请稍后重试");
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-3">
        <ChartCard title="本月阅读/播放趋势" className="xl:col-span-2"><ResponsiveContainer width="100%" height={260}><LineChart data={trendData}><CartesianGrid strokeDasharray="3 3" stroke="#e3dccd" /><XAxis dataKey="name" /><YAxis /><Tooltip /><Legend /><Line type="monotone" dataKey="阅读播放" stroke="#17352f" /><Line type="monotone" dataKey="互动" stroke="#c59b45" /><Line type="monotone" dataKey="涨粉线索" stroke="#667f55" /></LineChart></ResponsiveContainer></ChartCard>
        <ChartCard title="内容类型表现对比"><ResponsiveContainer width="100%" height={260}><PieChart><Pie data={typeData} dataKey="value" nameKey="name" outerRadius={88} label>{typeData.map((_, index) => <Cell key={index} fill={["#17352f", "#667f55", "#c59b45", "#8f6d4e", "#5d6773"][index]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></ChartCard>
      </div>
      <ChartCard title="平台表现对比"><ResponsiveContainer width="100%" height={230}><BarChart data={platformData}><CartesianGrid strokeDasharray="3 3" stroke="#e3dccd" /><XAxis dataKey="name" /><YAxis /><Tooltip /><Bar dataKey="value" name="阅读/播放" fill="#17352f" /><Bar dataKey="互动" fill="#c59b45" /></BarChart></ResponsiveContainer></ChartCard>
      <Card className="p-5">
        <SectionTitle title="内容有效性评分与数据录入" />
        <div className="space-y-3">
          {contents.filter((item) => item.status === "已发布" || item.status === "已复盘").map((item) => (
            <div key={item.id} className="grid gap-3 rounded-lg border border-[#e3dccd] bg-white p-3 md:grid-cols-[1fr_110px_110px_110px_110px]">
              <div><p className="font-semibold">{item.title}</p><p className="text-sm text-moss">{item.goal}：核心关注 {item.goal === "品牌曝光" ? "阅读/播放、触达、转发、完读率" : item.goal === "学术影响" ? "收藏、转发、专业评论、停留时长" : item.goal === "用户互动" ? "评论、私信、关注、点赞" : "留资、咨询、报名、二维码转化"}</p></div>
              <MetricInput label="阅读/播放" value={item.metrics.views} onChange={(v) => updateContent(item.id, { metrics: { ...item.metrics, views: v } })} />
              <MetricInput label="点赞" value={item.metrics.likes} onChange={(v) => updateContent(item.id, { metrics: { ...item.metrics, likes: v } })} />
              <MetricInput label="收藏" value={item.metrics.saves} onChange={(v) => updateContent(item.id, { metrics: { ...item.metrics, saves: v } })} />
              <MetricInput label="线索" value={item.metrics.leads} onChange={(v) => updateContent(item.id, { metrics: { ...item.metrics, leads: v } })} />
            </div>
          ))}
        </div>
      </Card>
      <Card className="p-5">
        <SectionTitle
          title="月度复盘结论"
          action={
            <button onClick={generateMonthlyReview} disabled={aiLoading} className="flex items-center gap-2 rounded-lg bg-ink px-3 py-2 text-sm text-white disabled:bg-stone-300">
              <Sparkles size={16} />
              {aiLoading ? "生成中" : "AI 生成月度复盘"}
            </button>
          }
        />
        {aiError && <p className="mb-3 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700">{aiError}</p>}
        <textarea value={monthlyReview} onChange={(event) => setMonthlyReview(event.target.value)} className="min-h-32 w-full rounded-lg border border-[#d9cfbd] bg-white p-3 leading-7 outline-none" />
        <p className="mt-3 text-xs text-moss">AI 内容需经医学与合规审核后使用，不会自动改变任何审核状态。</p>
      </Card>
    </div>
  );
}

function AssetLibrary({ assets, setAssets, launchFromAsset }: { assets: Asset[]; setAssets: (assets: Asset[]) => void; launchFromAsset: () => void }) {
  return (
    <Card className="p-5">
      <SectionTitle title="内容资产库" />
      <div className="mb-4 grid gap-3 md:grid-cols-9">{["高表现选题", "标题模板", "内容结构模板", "常用话术", "图片模板", "视频模板", "医学资料", "合规案例", "优秀内容案例"].map((item) => <button key={item} className="rounded-lg border border-[#d9cfbd] bg-white px-3 py-2 text-sm">{item}</button>)}</div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {assets.map((asset) => (
          <Card key={asset.id} className="p-4">
            <div className="flex items-start justify-between gap-3"><Badge>{asset.category}</Badge><button onClick={() => setAssets(assets.map((item) => item.id === asset.id ? { ...item, favorite: !item.favorite } : item))} className="text-gold">{asset.favorite ? "已收藏" : "收藏"}</button></div>
            <h3 className="mt-3 font-semibold">{asset.title}</h3>
            <p className="mt-2 text-sm leading-6 text-moss">{asset.preview}</p>
            <p className="mt-2 text-xs text-moss">关联来源：{asset.sourceContent}</p>
            <div className="mt-3 flex flex-wrap gap-1">{asset.tags.map((tag) => <Badge key={tag}>{tag}</Badge>)}</div>
            <div className="mt-4 flex items-center justify-between"><span className="text-sm text-moss">使用 {asset.uses} 次</span><button onClick={launchFromAsset} className="rounded-lg bg-ink px-3 py-1.5 text-sm text-white">复制为新内容</button></div>
          </Card>
        ))}
      </div>
    </Card>
  );
}

function AiAssistantPanel({ content, update }: { content: Content; update: (id: string, patch: Partial<Content>) => void }) {
  const [loadingTask, setLoadingTask] = useState<"title" | "outline" | null>(null);
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("AI 内容需经医学与合规审核后使用");
  const [titles, setTitles] = useState<AiTitleResult["titles"]>([]);
  const [draft, setDraft] = useState("");
  const [riskNotes, setRiskNotes] = useState<string[]>([]);

  async function generateTitles() {
    setLoadingTask("title");
    setError("");
    try {
      const data = await callAi<AiTitleResult>({ task: "title", content });
      setTitles(data.result.titles);
      setWarning(data.warning || warning);
    } catch (aiError) {
      setError(aiError instanceof Error ? aiError.message : "AI 调用失败，请稍后重试");
    } finally {
      setLoadingTask(null);
    }
  }

  async function generateOutline() {
    setLoadingTask("outline");
    setError("");
    try {
      const data = await callAi<AiOutlineResult>({ task: "outline", content });
      setDraft(`${data.result.outline}\n\n初稿：\n${data.result.draft}`);
      setRiskNotes(data.result.riskNotes);
      setWarning(data.warning || warning);
    } catch (aiError) {
      setError(aiError instanceof Error ? aiError.message : "AI 调用失败，请稍后重试");
    } finally {
      setLoadingTask(null);
    }
  }

  return (
    <DrawerSection title="AI 辅助">
      <div className="rounded-lg bg-[#eef1e9] p-3 text-sm text-moss">
        仅用于资料检索、标题建议、提纲与初稿阶段，不替代医学审核与合规审核。
      </div>
      {error && <p className="rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <div className="grid grid-cols-2 gap-2">
        <button onClick={generateTitles} disabled={loadingTask !== null} className="flex items-center justify-center gap-2 rounded-lg bg-ink px-3 py-2 text-sm text-white disabled:bg-stone-300">
          <Sparkles size={16} />
          {loadingTask === "title" ? "生成中" : "生成标题建议"}
        </button>
        <button onClick={generateOutline} disabled={loadingTask !== null} className="flex items-center justify-center gap-2 rounded-lg border border-[#d9cfbd] bg-white px-3 py-2 text-sm disabled:bg-stone-100">
          <Sparkles size={16} />
          {loadingTask === "outline" ? "生成中" : "生成提纲/初稿"}
        </button>
      </div>
      {titles.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-moss">标题建议</p>
          {titles.map((item, index) => (
            <div key={`${item.platform}-${index}`} className="rounded-lg border border-[#e3dccd] bg-[#fbf8f1] p-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{item.title}</p>
                  <p className="mt-1 text-xs text-moss">{item.platform} · {item.reason}</p>
                </div>
                <button onClick={() => update(content.id, { title: item.title })} className="shrink-0 rounded bg-ink px-2 py-1 text-xs text-white">应用</button>
              </div>
            </div>
          ))}
        </div>
      )}
      {draft && (
        <div>
          <label className="block">
            <span className="mb-1 block text-xs text-moss">AI 草稿，可编辑后应用</span>
            <textarea value={draft} onChange={(event) => setDraft(event.target.value)} className="min-h-36 w-full rounded-lg border border-[#d9cfbd] bg-[#fbf8f1] p-2 text-sm leading-6 outline-none" />
          </label>
          {riskNotes.length > 0 && <p className="mt-2 text-xs text-moss">风险提示：{riskNotes.join("；")}</p>}
          <button onClick={() => update(content.id, { outline: draft })} className="mt-3 rounded-lg bg-ink px-3 py-2 text-sm text-white">应用到文案提纲</button>
        </div>
      )}
      <p className="text-xs text-moss">{warning}</p>
    </DrawerSection>
  );
}

function PublishTaskDrawer({
  task,
  contents,
  assets,
  close,
  updateTask,
  updateVersion,
  runQuality,
  submitReview,
  approve,
  publish,
  retry
}: {
  task: PublishTask;
  contents: Content[];
  assets: Asset[];
  close: () => void;
  updateTask: (id: string, patch: Partial<PublishTask>) => void;
  updateVersion: (taskId: string, versionId: string, patch: Partial<PlatformPublishVersion>, resetReview?: boolean) => void;
  runQuality: (taskId: string) => void;
  submitReview: (taskId: string) => void;
  approve: (taskId: string) => void;
  publish: (taskId: string) => void;
  retry: (taskId: string) => void;
}) {
  const [activePlatform, setActivePlatform] = useState<PublishPlatform>(task.versions[0]?.platform ?? "公众号");
  const activeVersion = task.versions.find((version) => version.platform === activePlatform) ?? task.versions[0];

  function addPlatform(platform: PublishPlatform) {
    if (task.versions.some((version) => version.platform === platform)) return;
    updateTask(task.id, { versions: [...task.versions, makePublishVersion(platform, task.title, "2026-09-01", "待装配", { id: makeLocalId(`pv-${platform}`) })] });
    setActivePlatform(platform);
  }

  function removePlatform(platform: PublishPlatform) {
    if (task.versions.length <= 1) return;
    const versions = task.versions.filter((version) => version.platform !== platform);
    updateTask(task.id, { versions });
    setActivePlatform(versions[0]?.platform ?? "公众号");
  }

  function updateCritical(patch: Partial<PlatformPublishVersion>) {
    if (!activeVersion) return;
    updateVersion(task.id, activeVersion.id, patch, true);
  }

  return (
    <div className="fixed inset-0 z-40 bg-black/20">
      <aside className="absolute right-0 top-0 h-full w-full max-w-3xl overflow-y-auto bg-[#fbf8f1] p-5 shadow-2xl">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-moss">发布任务详情</p>
            <h3 className="text-xl font-bold">{task.title}</h3>
          </div>
          <button onClick={close} className="rounded-lg border border-[#d9cfbd] bg-white p-2"><X size={18} /></button>
        </div>

        <DrawerSection title="基础信息">
          <div className="grid gap-3 md:grid-cols-2">
            <label className="block"><span className="mb-1 block text-xs text-moss">任务标题</span><input value={task.title} onChange={(event) => updateTask(task.id, { title: event.target.value })} className="w-full rounded-lg border border-[#d9cfbd] bg-white p-2 text-sm outline-none" /></label>
            <label className="block"><span className="mb-1 block text-xs text-moss">负责人</span><input value={task.owner} onChange={(event) => updateTask(task.id, { owner: event.target.value })} className="w-full rounded-lg border border-[#d9cfbd] bg-white p-2 text-sm outline-none" /></label>
            <label className="block md:col-span-2"><span className="mb-1 block text-xs text-moss">母内容 / 内容资产</span><select value={task.sourceAssetId ? `asset:${task.sourceAssetId}` : task.sourceContentId} onChange={(event) => {
              const value = event.target.value;
              if (value.startsWith("asset:")) {
                const asset = assets.find((item) => item.id === value.replace("asset:", ""));
                updateTask(task.id, { sourceAssetId: asset?.id, sourceContentId: `asset-${asset?.id}`, title: asset?.title ?? task.title });
              } else {
                const content = contents.find((item) => item.id === value);
                updateTask(task.id, { sourceAssetId: undefined, sourceContentId: value, title: content?.title ?? task.title, owner: content?.owner ?? task.owner });
              }
            }} className="w-full rounded-lg border border-[#d9cfbd] bg-white p-2 text-sm outline-none">
              {contents.map((content) => <option key={content.id} value={content.id}>{content.topicCode} · {content.title}</option>)}
              {assets.map((asset) => <option key={asset.id} value={`asset:${asset.id}`}>资产 · {asset.title}</option>)}
            </select></label>
            <label className="block md:col-span-2"><span className="mb-1 block text-xs text-moss">封面</span><input value={task.cover} onChange={(event) => updateTask(task.id, { cover: event.target.value })} className="w-full rounded-lg border border-[#d9cfbd] bg-white p-2 text-sm outline-none" /></label>
          </div>
        </DrawerSection>

        <DrawerSection title="平台版本">
          <div className="mb-3 flex flex-wrap gap-2">
            {publishPlatforms.map((platform) => {
              const exists = task.versions.some((version) => version.platform === platform);
              return (
                <button key={platform} onClick={() => exists ? setActivePlatform(platform) : addPlatform(platform)} className={`rounded-lg px-3 py-2 text-sm ${activePlatform === platform ? "bg-ink text-white" : "border border-[#d9cfbd] bg-white"}`}>
                  {exists ? platform : `添加${platform}`}
                </button>
              );
            })}
          </div>
          {activeVersion && (
            <div className="space-y-3">
              <div className="grid gap-3 md:grid-cols-4">
                <Info label="平台" value={activeVersion.platform} />
                <Info label="状态" value={activeVersion.publishStatus} />
                <Info label="审核" value={activeVersion.reviewStatus} />
                <Info label="质检" value={activeVersion.qualityLevel} />
              </div>
              <label className="block"><span className="mb-1 block text-xs text-moss">计划发布时间</span><input value={activeVersion.planTime} onChange={(event) => updateVersion(task.id, activeVersion.id, { planTime: event.target.value })} className="w-full rounded-lg border border-[#d9cfbd] bg-white p-2 text-sm outline-none" /></label>
              <label className="block"><span className="mb-1 block text-xs text-moss">标题</span><input value={activeVersion.title} onChange={(event) => updateCritical({ title: event.target.value })} className="w-full rounded-lg border border-[#d9cfbd] bg-white p-2 text-sm outline-none" /></label>
              <label className="block"><span className="mb-1 block text-xs text-moss">封面 / 素材</span><input value={activeVersion.cover} onChange={(event) => updateVersion(task.id, activeVersion.id, { cover: event.target.value })} className="w-full rounded-lg border border-[#d9cfbd] bg-white p-2 text-sm outline-none" /></label>

              {activeVersion.platform === "公众号" && <>
                <label className="block"><span className="mb-1 block text-xs text-moss">摘要</span><textarea value={activeVersion.summary ?? ""} onChange={(event) => updateVersion(task.id, activeVersion.id, { summary: event.target.value })} className="h-20 w-full rounded-lg border border-[#d9cfbd] bg-white p-2 text-sm outline-none" /></label>
                <label className="block"><span className="mb-1 block text-xs text-moss">正文</span><textarea value={activeVersion.body} onChange={(event) => updateCritical({ body: event.target.value })} className="h-32 w-full rounded-lg border border-[#d9cfbd] bg-white p-2 text-sm outline-none" /></label>
                <label className="block"><span className="mb-1 block text-xs text-moss">来源</span><input value={activeVersion.source ?? ""} onChange={(event) => updateCritical({ source: event.target.value })} className="w-full rounded-lg border border-[#d9cfbd] bg-white p-2 text-sm outline-none" /></label>
                <label className="block"><span className="mb-1 block text-xs text-moss">免责声明</span><textarea value={activeVersion.disclaimer ?? ""} onChange={(event) => updateCritical({ disclaimer: event.target.value })} className="h-20 w-full rounded-lg border border-[#d9cfbd] bg-white p-2 text-sm outline-none" /></label>
              </>}
              {activeVersion.platform === "小红书" && <>
                <label className="block"><span className="mb-1 block text-xs text-moss">正文</span><textarea value={activeVersion.body} onChange={(event) => updateCritical({ body: event.target.value })} className="h-32 w-full rounded-lg border border-[#d9cfbd] bg-white p-2 text-sm outline-none" /></label>
                <label className="block"><span className="mb-1 block text-xs text-moss">图片</span><input value={activeVersion.images ?? ""} onChange={(event) => updateVersion(task.id, activeVersion.id, { images: event.target.value })} className="w-full rounded-lg border border-[#d9cfbd] bg-white p-2 text-sm outline-none" /></label>
                <label className="block"><span className="mb-1 block text-xs text-moss">标签</span><input value={activeVersion.tags ?? ""} onChange={(event) => updateVersion(task.id, activeVersion.id, { tags: event.target.value })} className="w-full rounded-lg border border-[#d9cfbd] bg-white p-2 text-sm outline-none" /></label>
                <label className="block"><span className="mb-1 block text-xs text-moss">首评</span><input value={activeVersion.firstComment ?? ""} onChange={(event) => updateVersion(task.id, activeVersion.id, { firstComment: event.target.value })} className="w-full rounded-lg border border-[#d9cfbd] bg-white p-2 text-sm outline-none" /></label>
              </>}
              {activeVersion.platform === "知乎" && <>
                <label className="block"><span className="mb-1 block text-xs text-moss">正文</span><textarea value={activeVersion.body} onChange={(event) => updateCritical({ body: event.target.value })} className="h-40 w-full rounded-lg border border-[#d9cfbd] bg-white p-2 text-sm outline-none" /></label>
                <label className="block"><span className="mb-1 block text-xs text-moss">观点来源 / 参考资料</span><input value={activeVersion.source ?? ""} onChange={(event) => updateCritical({ source: event.target.value })} className="w-full rounded-lg border border-[#d9cfbd] bg-white p-2 text-sm outline-none" /></label>
                <label className="block"><span className="mb-1 block text-xs text-moss">话题 / 标签</span><input value={activeVersion.tags ?? ""} onChange={(event) => updateVersion(task.id, activeVersion.id, { tags: event.target.value })} className="w-full rounded-lg border border-[#d9cfbd] bg-white p-2 text-sm outline-none" /></label>
                <label className="block"><span className="mb-1 block text-xs text-moss">免责声明</span><textarea value={activeVersion.disclaimer ?? ""} onChange={(event) => updateCritical({ disclaimer: event.target.value })} className="h-20 w-full rounded-lg border border-[#d9cfbd] bg-white p-2 text-sm outline-none" /></label>
              </>}
              {activeVersion.platform === "视频号" && <>
                <label className="block"><span className="mb-1 block text-xs text-moss">视频</span><input value={activeVersion.video ?? ""} onChange={(event) => updateVersion(task.id, activeVersion.id, { video: event.target.value })} className="w-full rounded-lg border border-[#d9cfbd] bg-white p-2 text-sm outline-none" /></label>
                <label className="block"><span className="mb-1 block text-xs text-moss">简介</span><textarea value={activeVersion.description ?? ""} onChange={(event) => updateVersion(task.id, activeVersion.id, { description: event.target.value })} className="h-20 w-full rounded-lg border border-[#d9cfbd] bg-white p-2 text-sm outline-none" /></label>
                <label className="block"><span className="mb-1 block text-xs text-moss">话题</span><input value={activeVersion.topics ?? ""} onChange={(event) => updateVersion(task.id, activeVersion.id, { topics: event.target.value })} className="w-full rounded-lg border border-[#d9cfbd] bg-white p-2 text-sm outline-none" /></label>
              </>}
              <div className="rounded-lg border border-[#e3dccd] bg-white p-3 text-sm text-moss">
                <p className="font-semibold text-ink">质检结果</p>
                <ul className="mt-2 list-disc space-y-1 pl-5">{activeVersion.qualityMessages.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
              <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
                <button onClick={() => runQuality(task.id)} className="rounded-lg border border-[#d9cfbd] bg-white px-3 py-2 text-sm">质检</button>
                <button onClick={() => submitReview(task.id)} className="rounded-lg border border-[#d9cfbd] bg-white px-3 py-2 text-sm">提交审核</button>
                <button onClick={() => approve(task.id)} className="rounded-lg border border-[#d9cfbd] bg-white px-3 py-2 text-sm">审核通过</button>
                <button onClick={() => publish(task.id)} className="rounded-lg bg-ink px-3 py-2 text-sm text-white">Mock 发布</button>
                <button onClick={() => updateVersion(task.id, activeVersion.id, { publishStatus: "待装配" })} className="rounded-lg border border-[#d9cfbd] bg-white px-3 py-2 text-sm">暂停</button>
                <button onClick={() => retry(task.id)} className="rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-700">重试</button>
                <button onClick={() => navigator.clipboard.writeText(activeVersion.body)} className="rounded-lg border border-[#d9cfbd] bg-white px-3 py-2 text-sm">复制文案</button>
                <button onClick={() => removePlatform(activeVersion.platform)} className="rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-700">移除平台</button>
              </div>
            </div>
          )}
        </DrawerSection>
      </aside>
    </div>
  );
}

function DetailDrawer({ content, close, update }: { content: Content; close: () => void; update: (id: string, patch: Partial<Content>) => void }) {
  return (
    <aside className="fixed inset-y-0 right-0 z-30 w-full overflow-y-auto border-l border-[#d9cfbd] bg-[#fbf8f1] p-5 shadow-2xl md:w-[520px] thin-scrollbar">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div><p className="text-sm text-moss">内容详情抽屉</p><h2 className="text-xl font-bold">{content.title}</h2></div>
        <button onClick={close} className="rounded-lg border border-[#d9cfbd] p-2"><X size={18} /></button>
      </div>
      <AiAssistantPanel content={content} update={update} />
      <DrawerSection title="基础信息">
        <Info label="选题ID" value={content.topicCode} />
        <Field label="内容标题 / 核心选题" value={content.title} onChange={(v) => update(content.id, { title: v })} />
        <div className="grid grid-cols-2 gap-3"><Info label="内容类型" value={content.type} /><Info label="目标人群" value={content.audience} /><Info label="发布平台" value={content.platforms.join("、")} /><Info label="内容目标" value={content.goal} /><Info label="负责人" value={content.owner} /><Info label="协作人" value={content.collaborators} /><Info label="截止时间" value={content.deadline} /><Info label="优先级" value={content.priority} /></div>
        <Info label="参考资料" value={content.materialLinks} />
      </DrawerSection>
      <DrawerSection title="生产信息">
        <Info label="当前状态" value={content.status} />
        <Info label="生产工单与 SOP 进度" value={`${content.sopTemplate} · ${content.progress}% · 当前：${content.currentStep}`} />
        <div className="h-2 rounded-full bg-[#e8dfce]"><div className="h-2 rounded-full bg-gold" style={{ width: `${content.progress}%` }} /></div>
        <Field label="文案提纲" value={content.outline} onChange={(v) => update(content.id, { outline: v })} multiline />
        <Field label="设计文件 / 视频素材" value={content.materialLinks} onChange={(v) => update(content.id, { materialLinks: v })} />
        <div className="grid grid-cols-2 gap-3"><SelectField label="医学审核状态" value={content.medicalReview} options={["无需审核", "待医学审核", "已通过", "需修改"]} onChange={(v) => update(content.id, { medicalReview: v as ReviewStatus })} /><SelectField label="合规审核状态" value={content.complianceReview} options={["无需审核", "待合规审核", "已通过", "需修改"]} onChange={(v) => update(content.id, { complianceReview: v as ReviewStatus })} /></div>
        <div className="flex flex-wrap gap-2">{content.riskTags.map((tag) => <Badge key={tag}>{tag}</Badge>)}</div>
        <Field label="医学审核意见" value={content.medicalOpinion} onChange={(v) => update(content.id, { medicalOpinion: v })} multiline />
        <Field label="合规审核意见" value={content.complianceOpinion} onChange={(v) => update(content.id, { complianceOpinion: v })} multiline />
      </DrawerSection>
      <DrawerSection title="发布与数据">
        <Info label="发布包" value={content.packageReady ? "最终文案、封面图、配图/视频、平台标题、话题标签、发布时间、二维码或转化路径、评论区引导话术已准备" : "待打包"} />
        <Field label="发布时间" value={content.publishDate} onChange={(v) => update(content.id, { publishDate: v })} />
        <Field label="内容链接" value={content.publishLink} onChange={(v) => update(content.id, { publishLink: v })} />
        <div className="grid grid-cols-2 gap-3">
          {(["views", "likes", "saves", "comments", "shares", "followers", "leads"] as const).map((key) => <MetricInput key={key} label={{ views: "阅读/播放", likes: "点赞", saves: "收藏", comments: "评论", shares: "转发", followers: "涨粉", leads: "私信/线索" }[key]} value={content.metrics[key]} onChange={(v) => update(content.id, { metrics: { ...content.metrics, [key]: v } })} />)}
        </div>
        <SelectField label="表现评级" value={content.rating} options={["超预期", "达标", "一般", "待优化"]} onChange={(v) => update(content.id, { rating: v as Rating })} />
        <Field label="复盘结论：什么有效、什么失效、下一次如何改" value={content.review} onChange={(v) => update(content.id, { review: v })} multiline />
      </DrawerSection>
    </aside>
  );
}

function ChartCard({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return <Card className={`p-5 ${className}`}><SectionTitle title={title} />{children}</Card>;
}

function Filter({ value, setValue, options }: { value: string; setValue: (value: string) => void; options: string[] }) {
  return <select value={value} onChange={(event) => setValue(event.target.value)} className="rounded-lg border border-[#d9cfbd] bg-white px-3 py-2 outline-none">{options.map((option) => <option key={option}>{option}</option>)}</select>;
}

function DrawerSection({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="mb-5 rounded-lg border border-[#e3dccd] bg-white p-4"><h3 className="mb-3 font-semibold">{title}</h3><div className="space-y-3">{children}</div></section>;
}

function Info({ label, value }: { label: string; value: string }) {
  return <div className="rounded-lg bg-[#f5f1e8] p-3"><p className="text-xs text-moss">{label}</p><p className="mt-1 text-sm font-medium break-words">{value}</p></div>;
}

function Field({ label, value, onChange, multiline = false }: { label: string; value: string; onChange: (value: string) => void; multiline?: boolean }) {
  return <label className="block"><span className="mb-1 block text-xs text-moss">{label}</span>{multiline ? <textarea value={value} onChange={(e) => onChange(e.target.value)} className="min-h-24 w-full rounded-lg border border-[#d9cfbd] bg-[#fbf8f1] p-2 text-sm outline-none" /> : <input value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-lg border border-[#d9cfbd] bg-[#fbf8f1] p-2 text-sm outline-none" />}</label>;
}

function SelectField({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return <label className="block"><span className="mb-1 block text-xs text-moss">{label}</span><select value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-lg border border-[#d9cfbd] bg-[#fbf8f1] p-2 text-sm outline-none">{options.map((option) => <option key={option}>{option}</option>)}</select></label>;
}

function MetricInput({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return <label className="block"><span className="mb-1 block text-xs text-moss">{label}</span><input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full rounded-lg border border-[#d9cfbd] bg-[#fbf8f1] p-2 text-sm outline-none" /></label>;
}

