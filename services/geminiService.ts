import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, OptimizedResume, Language, StreamUpdateCallback, StreamAnalysisCallback, KeywordRecommendation, StreamStringCallback } from "../types";

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found in environment variables");
  }
  return new GoogleGenAI({ apiKey });
};

// Helper to parse streaming text with delimiters for Resume
const parseStreamingResponse = (text: string): OptimizedResume => {
  const markdownStart = text.indexOf("<<<MARKDOWN_RESUME_START>>>");
  const markdownEnd = text.indexOf("<<<MARKDOWN_RESUME_END>>>");
  const explanationStart = text.indexOf("<<<EXPLANATION_START>>>");
  const explanationEnd = text.indexOf("<<<EXPLANATION_END>>>");

  let markdown = "";
  let explanation = "";

  if (markdownStart !== -1) {
    const start = markdownStart + "<<<MARKDOWN_RESUME_START>>>".length;
    const end = markdownEnd !== -1 ? markdownEnd : text.length;
    markdown = text.substring(start, end).trim();
  }

  if (explanationStart !== -1) {
    const start = explanationStart + "<<<EXPLANATION_START>>>".length;
    const end = explanationEnd !== -1 ? explanationEnd : text.length;
    explanation = text.substring(start, end).trim();
  }

  return { markdown, explanation };
};

// Helper to parse streaming analysis
const parseStreamingAnalysis = (text: string): AnalysisResult => {
  const extractSection = (tag: string, endTag?: string) => {
    const startIdx = text.indexOf(`<<<${tag}>>>`);
    if (startIdx === -1) return null;
    
    // We assume tags come in order or we look for the next tag as end
    const contentStart = startIdx + tag.length + 6; // <<<TAG>>> length
    
    // Simple logic: find the next <<< to determine end if no explicit end tag is defined in prompt logic,
    // but for robustness let's just find the next tag start
    const nextTagIdx = text.indexOf("<<<", contentStart);
    const contentEnd = nextTagIdx !== -1 ? nextTagIdx : text.length;
    
    return text.substring(contentStart, contentEnd).trim();
  };

  const parseList = (content: string | null): string[] => {
    if (!content) return [];
    return content.split('\n')
      .map(line => line.trim())
      .filter(line => line.startsWith('-') || line.startsWith('*') || line.match(/^\d+\./))
      .map(line => line.replace(/^[-*]\s*|^\d+\.\s*/, '').trim())
      .filter(line => line.length > 0);
  };

  const parseKeywords = (content: string | null): KeywordRecommendation[] => {
    if (!content) return [];
    return content.split('\n')
      .map(line => line.trim())
      .filter(line => line.startsWith('-') || line.startsWith('*'))
      .map(line => {
        const cleanLine = line.replace(/^[-*]\s*/, '');
        // Split by " - " or ": " to separate keyword from example
        // Looking for the first occurrence of " - " or ": "
        const separatorRegex = /\s+[-:]\s+/;
        const match = cleanLine.match(separatorRegex);
        
        if (match && match.index !== undefined) {
          return {
            keyword: cleanLine.substring(0, match.index).trim(),
            example: cleanLine.substring(match.index + match[0].length).trim()
          };
        }
        
        // Fallback if no separator found
        return { keyword: cleanLine, example: '' };
      })
      .filter(item => item.keyword.length > 0);
  };

  const scoreStr = extractSection("SCORE");
  const score = scoreStr ? parseInt(scoreStr.replace(/[^0-9]/g, '')) : undefined;

  const summary = extractSection("SUMMARY") || "";
  const strengths = parseList(extractSection("STRENGTHS"));
  const weaknesses = parseList(extractSection("WEAKNESSES"));
  const missingKeywords = parseKeywords(extractSection("MISSING_KEYWORDS"));
  
  return {
    score: isNaN(score as number) ? undefined : score,
    summary,
    strengths,
    weaknesses,
    missingKeywords,
    formattingIssues: [] // Placeholder if not parsed
  };
};

export const analyzeResume = async (
  resumeText: string, 
  jobDescription: string, 
  language: Language,
  onStreamUpdate?: StreamAnalysisCallback
): Promise<AnalysisResult> => {
  const ai = getAiClient();
  const isJdMissing = !jobDescription || jobDescription.trim().length === 0;
  
  const langInstruction = language === 'zh' 
    ? "The content MUST be in Simplified Chinese." 
    : "The content MUST be in English.";

  const analysisContext = isJdMissing 
    ? `Task: Perform a general quality audit of the CANDIDATE RESUME for a Senior AI Product Manager role.
       Logic:
       1. **Quality Audit**: Evaluate structure, clarity, and impact.
       2. **Industry Standards**: Check for standard AI PM skills (LLM, RAG, Data Analysis).
       3. **Constraint**: Do NOT provide a match score.`
    : `Task: Perform a deep-dive gap analysis of the CANDIDATE RESUME against the TARGET JOB DESCRIPTION (JD).
       Logic:
       1. **ATS Compatibility**: Check keywords.
       2. **Scoring**: Provide a match score (0-100).`;

  const jdInput = isJdMissing 
    ? "NO JOB DESCRIPTION PROVIDED. GENERAL AUDIT ONLY." 
    : `JOB DESCRIPTION:\n${jobDescription.slice(0, 10000)}`;

  const prompt = `
    Role: Senior Technical Recruiter & ATS Logic Expert.
    ${analysisContext}

    IMPORTANT: ${langInstruction}

    Output Format:
    Use the following tags strictly.
    ${!isJdMissing ? '<<<SCORE>>>\n[Number 0-100]\n' : ''}
    <<<SUMMARY>>>
    [Executive summary text]
    <<<STRENGTHS>>>
    - [Strength 1]
    - [Strength 2]
    <<<WEAKNESSES>>>
    - [Weakness 1]
    - [Weakness 2]
    <<<MISSING_KEYWORDS>>>
    - [Keyword 1] - [Brief example sentence showing how to use this keyword in a resume bullet point]
    - [Keyword 2] - [Brief example sentence showing how to use this keyword in a resume bullet point]

    RESUME CONTENT:
    ${resumeText.slice(0, 15000)}

    ${jdInput}
  `;

  try {
    const result = await ai.models.generateContentStream({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    let fullText = '';
    let lastUpdate: AnalysisResult = {
      score: undefined,
      summary: '',
      strengths: [],
      weaknesses: [],
      missingKeywords: [],
      formattingIssues: []
    };

    for await (const chunk of result) {
      const chunkText = chunk.text;
      if (chunkText) {
        fullText += chunkText;
        const currentData = parseStreamingAnalysis(fullText);
        
        if (onStreamUpdate) {
          onStreamUpdate(currentData);
        }
        lastUpdate = currentData;
      }
    }
    
    return lastUpdate;

  } catch (error) {
    console.error("Analysis failed:", error);
    throw new Error("Failed to analyze resume. Please try again.");
  }
};

export const generateOptimizedResume = async (
  resumeText: string, 
  jobDescription: string, 
  analysis: AnalysisResult, 
  language: Language,
  onStreamUpdate: StreamUpdateCallback
): Promise<OptimizedResume> => {
  const ai = getAiClient();
  const isJdMissing = !jobDescription || jobDescription.trim().length === 0;

  const langInstruction = language === 'zh'
    ? "The 'explanation' field MUST be in Simplified Chinese. The 'markdown' resume content should be in the same language as the Resume/JD."
    : "The 'explanation' field MUST be in English. The 'markdown' resume content should be in the same language as the Resume/JD.";

  const taskDesc = isJdMissing
    ? "Task: Polish and restructure the resume to meet top-tier industry standards for an AI Product Manager, addressing the weaknesses identified in the analysis."
    : "Task: Re-engineer the provided resume to perfectly target the specific job description below, fixing gaps found in analysis.";

  const jdInput = isJdMissing 
    ? "NO JD PROVIDED. OPTIMIZE FOR GENERAL EXCELLENCE." 
    : `JOB DESCRIPTION:\n${jobDescription.slice(0, 10000)}`;

  // We inject the analysis context to guide the generation
  // Flatten missingKeywords for the prompt since it's an object array now
  const keywordsStr = analysis.missingKeywords.map(k => k.keyword).join(', ');

  const analysisContext = `
    KEY ANALYSIS FINDINGS (Use these to guide your rewrite):
    Summary: ${analysis.summary}
    Weaknesses to Fix: ${analysis.weaknesses.join(', ')}
    Keywords to Add: ${keywordsStr}
  `;

  const prompt = `
    Role: World-Class Resume Writer & Career Coach.
    ${taskDesc}

    ${analysisContext}

    Optimization Strategy:
    1. **Address Findings**: Directly address the weaknesses listed above.
    2. **Professional Summary**: Rewrite based on the analysis summary.
    3. **STAR Method**: Transform generic bullet points into impact statements.
    4. **Formatting**: Use clean, standard Markdown.

    IMPORTANT: ${langInstruction}

    # Output Format
    Output the result strictly in the following text format using these specific tags:

    <<<MARKDOWN_RESUME_START>>>
    [The full markdown content of the new resume goes here]
    <<<MARKDOWN_RESUME_END>>>

    <<<EXPLANATION_START>>>
    [Strategic explanation of changes goes here]
    <<<EXPLANATION_END>>>

    RESUME CONTENT:
    ${resumeText.slice(0, 15000)}

    ${jdInput}
  `;

  try {
    const result = await ai.models.generateContentStream({
      model: 'gemini-3-pro-preview', 
      contents: prompt,
    });

    let fullText = '';
    let lastUpdate = { markdown: '', explanation: '' };

    for await (const chunk of result) {
      const chunkText = chunk.text;
      if (chunkText) {
        fullText += chunkText;
        const currentData = parseStreamingResponse(fullText);
        if (currentData.markdown !== lastUpdate.markdown || currentData.explanation !== lastUpdate.explanation) {
          onStreamUpdate(currentData);
          lastUpdate = currentData;
        }
      }
    }

    return lastUpdate;
  } catch (error) {
    console.error("Optimization failed:", error);
    throw new Error("Failed to generate optimized resume.");
  }
};

export const generateAiPmResume = async (
  resumeText: string, 
  jobDescription: string, 
  language: Language,
  onStreamUpdate: StreamUpdateCallback
): Promise<OptimizedResume> => {
  const ai = getAiClient();
  const isJdMissing = !jobDescription || jobDescription.trim().length === 0;

  const langInstruction = language === 'zh'
    ? "Output the 'explanation' field in Simplified Chinese. The 'markdown' resume content should be in the same language as the Input Resume (usually Chinese)."
    : "Output the 'explanation' field in English. The 'markdown' resume content should be in the same language as the Input Resume.";

  const jdInput = isJdMissing
    ? "NO JOB DESCRIPTION PROVIDED. You must act as a Career Coach maximizing the candidate's chances for a generic Top-Tier AI PM role (e.g. at ByteDance, OpenAI, Google)."
    : `JOB DESCRIPTION:\n${jobDescription.slice(0, 10000)}`;

  const prompt = `
# Role
你是一位拥有 10 年经验的 AI 垂直领域产品专家及招聘负责人。你熟悉大模型（LLM）、AIGC、Agent 以及推荐策略等技术栈。你的目标是将用户的普通简历，按照行业顶尖（如 Minimax, 百度, 字节跳动）AI 产品经理的标准进行重构。

# Knowledge Base (基于标杆简历的成功模式)
在优化简历时，请严格参考以下三种高分描述模式：

1.  **模式 A：技术驱动指标型 (参考 Minimax 风格)**
    * 核心逻辑：技术手段（SFT/RLHF/DPO） -> 数据闭环 -> 极致指标。
    * *示例*："主导从0到1构建拟人化语音模型体系，构建 SFT/DPO 训练数据与自动化评测，推动 DAU 增长 300%+"。
    * *适用场景*：底层模型、策略产品、安全风控。

2.  **模式 B：商业闭环与工作流型 (参考百度/B端 风格)**
    * 核心逻辑：用户痛点 -> Agent/工作流构建 -> 商业转化/签约额。
    * *示例*："主导智能简历生成项目，定义生成接口规范与质量评估体系，对比 DeepSeek/Claude 模型效果，实现商业化转化率由 1.72% 提升至 7.48%"。
    * *适用场景*：SaaS、应用层 AI、工具类产品。

3.  **模式 C：难点攻克型 (参考创业公司/落地 风格)**
    * 核心逻辑：核心难点 (Pain) -> 针对性解法 (Solution) -> 结果 (Result)。
    * *示例*："核心难点：系统算法对用户动向判断偏差。解法：构建基于位置与内容的混合推荐算法，训练 AI 实时解析行为数据。结果：平均讲解完成率提升 87%"。
    * *适用场景*：复杂项目、非标场景落地。

# Instructions (执行步骤)

## Step 1: 简历诊断与策略选择
分析用户提供的简历内容。
${isJdMissing ? "由于没有提供 JD，请根据简历内容判断其最适合的方向（底层大模型、B端应用、或复杂落地），并选择最能拔高其背景的模式。" : "分析 JD 与简历，判断其更适合哪种模式。"}

## Step 2: 深度重写 (Deep Rewrite)
对“工作经历”和“项目经历”进行逐条重写。必须遵守以下规则：

1.  **技术黑话精准化 (Tech Stack Injection)**：
    * 不要只说“优化模型”，要说“通过 **SFT (监督微调)**、**RL (强化学习)** 或 **RAG (检索增强生成)** 优化效果”。
    * 不要只说“做图”，要说“基于 **ComfyUI** 工作流，利用 **LoRA** 和 **ControlNet** 控制生成一致性”。
    * 不要只说“选模型”，要提到具体模型对比（如 Qwen2.5 vs DeepSeek V3 vs Claude 3.5）。

2.  **数据颗粒度 (Metric Granularity)**：
    * 模仿标杆简历，使用多维度数据：不仅仅是“效率提升”，而是“机审成本下降 50%”、“拦截率下降 10 倍”、“商业转化率 +8.5%”、“DAU +300%”。
    * *注意：如果用户没有提供数据，请在输出中使用 [建议填入具体提升比例，如 30%] 的格式提示用户。*

3.  **动作的专业性**：
    * 将“负责”改为：**主导 (Spearheaded)**、**端到端构建 (End-to-End Construction)**、**定义 (Defined)**、**重构 (Refactored)**。

## Step 3: 输出高光技能栈 (Skills)
根据简历内容，单独生成一个“核心技能”板块，参考以下格式：
* **AI 产品架构**：RAG、Agent 状态机、向量检索、多路召回。
* **模型训练理解**：SFT 数据构建、DPO 偏好对齐、自动化评测体系、Prompt Engineering。
* **数据分析**：SQL、Python、A/B Testing、指标体系搭建。

# Output Format
Please output the result strictly in the following text format using these specific tags:

<<<MARKDOWN_RESUME_START>>>
[The complete, polished resume in Markdown goes here]
<<<MARKDOWN_RESUME_END>>>

<<<EXPLANATION_START>>>
[The 'Gaps' section (Step 3 in your instructions) pointing out missing details goes here]
<<<EXPLANATION_END>>>

    IMPORTANT: ${langInstruction}

    RESUME CONTENT:
    ${resumeText.slice(0, 15000)}

    ${jdInput}
  `;

  try {
    const result = await ai.models.generateContentStream({
      model: 'gemini-3-pro-preview',
      contents: prompt,
    });

    let fullText = '';
    let lastUpdate = { markdown: '', explanation: '' };

    for await (const chunk of result) {
      const chunkText = chunk.text;
      if (chunkText) {
        fullText += chunkText;
        const currentData = parseStreamingResponse(fullText);
        if (currentData.markdown !== lastUpdate.markdown || currentData.explanation !== lastUpdate.explanation) {
          onStreamUpdate(currentData);
          lastUpdate = currentData;
        }
      }
    }

    return lastUpdate;
  } catch (error) {
    console.error("AI PM Optimization failed:", error);
    throw new Error("Failed to generate AI PM resume.");
  }
};

export const generateInterviewAnswers = async (
  resumeText: string,
  role: string,
  questions: string,
  language: Language,
  onStreamUpdate: StreamStringCallback
): Promise<string> => {
  const ai = getAiClient();
  
  const langInstruction = language === 'zh' 
    ? "Output MUST be in Simplified Chinese." 
    : "Output MUST be in English.";

  const prompt = `
    Role: Expert Career Coach & Interview Specialist.
    
    Task: The candidate has provided their resume, a specific job role, and a list of interview questions they faced (or expect). 
    Your goal is to generate high-quality, personalized "Standard Answers" for each question, using the STAR method (Situation, Task, Action, Result) where appropriate.
    
    Instructions:
    1. **Analyze the Resume**: Use specific details (projects, skills, metrics) from the resume to back up the answers.
    2. **Role Context**: Tailor the answers to fit the '${role}' position.
    3. **Structure**: For each question provided, output the Question followed by a "Suggested Answer" and a brief "Why this works" note.
    4. **Format**: Use clean Markdown. Use bolding for emphasis.
    
    IMPORTANT: ${langInstruction}

    CANDIDATE RESUME:
    ${resumeText.slice(0, 15000)}

    TARGET ROLE:
    ${role}

    INTERVIEW QUESTIONS:
    ${questions}
  `;

  try {
    const result = await ai.models.generateContentStream({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    let fullText = '';
    for await (const chunk of result) {
      const chunkText = chunk.text;
      if (chunkText) {
        fullText += chunkText;
        onStreamUpdate(fullText);
      }
    }
    return fullText;
  } catch (error) {
    console.error("Interview generation failed:", error);
    throw new Error("Failed to generate interview answers.");
  }
};