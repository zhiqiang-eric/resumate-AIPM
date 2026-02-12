export const translations = {
  en: {
    steps: {
      upload: 'Upload',
      analyzing: 'Analyze',
      results: 'Review',
      optimizing: 'Optimize',
      final: 'Done'
    },
    nav: {
      resumeMode: 'Resume Optimizer',
      interviewMode: 'Interview Copilot'
    },
    fileUpload: {
      resumeLabel: '1. Your Resume (Required)',
      uploadPdf: 'Upload PDF',
      pasteText: 'Paste Text',
      dropzoneActive: 'Click to replace',
      dropzoneInactive: 'Click to upload PDF',
      dropzoneDrag: 'or drag and drop',
      jdLabel: '2. Target Job Description (Optional)',
      resumePlaceholder: 'Paste your resume contents here...',
      jdPlaceholder: 'Paste the Job Description (JD) here... (Leave empty for general optimization)',
      analyzeBtn: 'Analyze Quality / Match',
      optimizeBtn: 'Auto-Optimize: AI PM Template',
      footer: 'Powered by Gemini AI • Secure Processing',
      errors: {
        noResume: 'Please provide your resume content.',
        noJd: 'Please provide the Job Description.',
        unsupported: 'Unsupported file format. Please upload PDF or TXT.',
        parseError: 'Failed to parse file.'
      }
    },
    loading: {
      analyzing: 'Analyzing Resume Quality...',
      optimizing: 'Applying Top AI PM Template...',
      generatingAnswers: 'Generating Expert Answers...',
      analyzeTips: [
        "Parsing structure...",
        "Evaluating content depth...",
        "Identifying skill gaps...",
        "Benchmarking against industry standards..."
      ],
      optimizeTips: [
        "Selecting best strategy pattern...",
        "Refactoring for SFT/RAG/Agent workflows...",
        "Injecting technical keywords...",
        "Quantifying business impact..."
      ]
    },
    dashboard: {
      scoreTitle: 'Quality & Match Score',
      summaryTitle: 'Analysis Summary',
      missingKeywords: 'Missing / Recommended Keywords',
      strengths: 'Strengths',
      weaknesses: 'Areas for Improvement',
      proceedBtn: 'Optimize based on Analysis',
      aiPmBtn: 'Apply AI PM Template',
      backBtn: 'Back to Upload'
    },
    result: {
      notesTitle: 'Optimization Notes & Gaps',
      copy: 'Copy Text',
      copied: 'Copied',
      download: 'Download .md',
      exportPdf: 'Export PDF',
      startOver: 'Start Over'
    },
    interview: {
      title: 'Interview Q&A Generator',
      subtitle: 'Input today\'s interview questions to get personalized, resume-based answers.',
      roleLabel: 'Target Role / Company',
      rolePlaceholder: 'e.g. Senior Product Manager at ByteDance',
      questionsLabel: 'Interview Questions / Experiences',
      questionsPlaceholder: 'Paste the questions you were asked (one per line)...\ne.g. Tell me about a time you handled a difficult stakeholder.\nHow do you prioritize features?',
      generateBtn: 'Generate Model Answers',
      noResumeWarning: 'Please upload a resume in the "Resume Optimizer" tab first for personalized answers.',
      answerTitle: 'Suggested Answers & Analysis'
    },
    app: {
      heroTitle: 'Optimize your resume for the AI era.',
      heroDesc: "Upload your resume. Use our AI PM Template to rewrite it instantly, or analyze it against a specific JD.",
      footer: 'ResuMate AI. Built for the modern job seeker.',
      title: 'ResuMate',
      subtitle: 'AI',
      version: 'v1.5.0'
    }
  },
  zh: {
    steps: {
      upload: '上传',
      analyzing: '分析',
      results: '预览',
      optimizing: '优化',
      final: '完成'
    },
    nav: {
      resumeMode: '简历优化',
      interviewMode: '面试复盘/演练'
    },
    fileUpload: {
      resumeLabel: '1. 您的简历 (必填)',
      uploadPdf: '上传 PDF',
      pasteText: '粘贴文本',
      dropzoneActive: '点击更换文件',
      dropzoneInactive: '点击上传 PDF',
      dropzoneDrag: '或拖拽文件至此',
      jdLabel: '2. 目标岗位描述 (选填)',
      resumePlaceholder: '在此粘贴您的简历内容...',
      jdPlaceholder: '在此粘贴职位描述 (JD)... (如不填则按行业标准优化)',
      analyzeBtn: '分析简历质量',
      optimizeBtn: '立即优化：大厂 AI PM 模板',
      footer: '由 Gemini AI 驱动 • 安全处理',
      errors: {
        noResume: '请提供您的简历内容。',
        noJd: '请提供职位描述。',
        unsupported: '不支持的文件格式。请上传 PDF 或 TXT。',
        parseError: '文件解析失败。'
      }
    },
    loading: {
      analyzing: '正在进行深度分析...',
      optimizing: '正在应用大厂 AI PM 模板...',
      generatingAnswers: '正在生成专家级回答...',
      analyzeTips: [
        "正在解析简历结构...",
        "评估内容深度与专业度...",
        "识别技能盲区...",
        "对比行业顶尖标准..."
      ],
      optimizeTips: [
        "正在匹配最佳改写模式 (Minimax/百度/创业)...",
        "植入 SFT/RAG/Agent 等技术关键词...",
        "量化商业与技术指标...",
        "生成高光技能板块..."
      ]
    },
    dashboard: {
      scoreTitle: '质量 & 匹配评分',
      summaryTitle: '分析总结',
      missingKeywords: '缺失/建议补充关键词 & 范例',
      strengths: '核心优势',
      weaknesses: '待改进项',
      proceedBtn: '基于分析生成简历',
      aiPmBtn: '一键应用大厂 AI PM 模板',
      backBtn: '返回首页'
    },
    result: {
      notesTitle: 'AI 优化说明 & 待补充信息',
      copy: '复制全文',
      copied: '已复制',
      download: '下载 .md',
      exportPdf: '导出 PDF',
      startOver: '重新开始'
    },
    interview: {
      title: '面试面经 & 答案生成',
      subtitle: '输入今天的面试经历或问题，AI 将结合您的简历生成标准答案。',
      roleLabel: '面试岗位 / 公司',
      rolePlaceholder: '例如：字节跳动 - 高级 AI 产品经理',
      questionsLabel: '面试问题 / 面经记录',
      questionsPlaceholder: '输入面试中遇到的问题（每行一个）...\n例如：请介绍一个你最自豪的 RAG 项目。\n当模型出现幻觉时，你是如何通过产品手段解决的？',
      generateBtn: '生成参考答案',
      noResumeWarning: '请先在“简历优化”标签页上传简历，以便生成个性化回答。',
      answerTitle: '参考答案 & 解析'
    },
    app: {
      heroTitle: '一键打造大厂标准的 AI 产品经理简历。',
      heroDesc: "上传您的简历。无需 JD 即可使用大厂模板进行重构，或粘贴 JD 进行精准匹配分析。",
      footer: 'ResuMate AI. 为现代求职者打造。',
      title: 'ResuMate',
      subtitle: 'AI',
      version: 'v1.5.0'
    }
  }
};