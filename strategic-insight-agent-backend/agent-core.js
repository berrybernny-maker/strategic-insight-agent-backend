(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.StrategicInsightAgent = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const DEFAULT_STRATEGY = ["年轻人消费", "ESG", "实验室钻石", "海外零售渠道"];

  const STRATEGY_EXPANSION = {
    "年轻人消费": ["young", "gen_z", "social", "tiktok", "live_stream", "affordable", "trend", "consumer"],
    ESG: ["esg", "recycle", "sustainability", "green", "compliance", "traceability", "responsible"],
    "实验室钻石": ["lab_grown", "diamond", "product", "synthetic", "pricing", "jewellery"],
    "海外零售渠道": ["overseas", "retail", "channels", "store", "marketplace", "cross_border", "middle_east", "europe", "us"],
  };

  const IMPACT_PATHS = [
    { key: "competition", label: "竞争加剧", risk: ["competition", "price war", "market share", "rival"] },
    { key: "supply_chain", label: "供应链冲击", risk: ["supply", "logistics", "sanction", "customs", "shipping"] },
    { key: "policy", label: "政策合规", risk: ["policy", "regulation", "compliance", "tariff", "sanction"] },
    { key: "brand", label: "品牌声誉", risk: ["boycott", "reputation", "viral", "controversy"] },
    { key: "product", label: "产品机会", opportunity: ["product", "lab_grown", "design", "collection", "affordable"] },
    { key: "channel", label: "渠道增长", opportunity: ["retail", "marketplace", "channel", "live_stream", "store"] },
    { key: "consumer", label: "消费趋势", opportunity: ["young", "gen_z", "consumer", "festival", "trend", "social"] },
    { key: "esg", label: "ESG增长", opportunity: ["esg", "green", "recycle", "traceability", "responsible"] },
  ];

  const MOCK_CARDS = [
    {
      region: "middle_east",
      topic: "competition",
      strategic_vertical: "overseas_retail_channels",
      canonical_event_key: "me_gold_retail_expansion_2026_q2",
      primary_source_id: "raw_me_001",
      supporting_source_ids: ["raw_me_002", "raw_me_003"],
      source_count: 3,
      importance_score: 0.6,
      confidence_score: 0.78,
      title: "中东本地金饰零售商加速开设年轻化门店",
      summary: "多家中东金饰零售商在购物中心和社交平台同步推出轻量化金饰系列，并用短视频达人引流，直接争夺年轻消费者和游客客群。",
      evidence_url: "mock://raw_me_001",
    },
    {
      region: "europe",
      topic: "product",
      strategic_vertical: "gold_jewellery",
      canonical_event_key: "eu_recycled_gold_traceability_2026_q2",
      primary_source_id: "raw_eu_011",
      supporting_source_ids: ["raw_eu_012"],
      source_count: 2,
      importance_score: 0.6,
      confidence_score: 0.66,
      title: "欧洲渠道提高再生金与可追溯材料展示要求",
      summary: "欧洲精品集合店开始要求供应商提供再生金比例、来源追溯和责任采购说明，ESG材料标签影响新品准入和货架推荐。",
      evidence_url: "mock://raw_eu_011",
    },
    {
      region: "us",
      topic: "product",
      strategic_vertical: "lab_grown_diamond",
      canonical_event_key: "us_lab_diamond_price_drop_2026_q2",
      primary_source_id: "raw_us_021",
      supporting_source_ids: ["raw_us_022", "raw_us_023", "raw_us_024"],
      source_count: 4,
      importance_score: 0.6,
      confidence_score: 0.84,
      title: "美国实验室钻石零售价继续下探",
      summary: "美国多个线上珠宝平台下调实验室钻石定价，并将预算友好、设计更新快作为年轻订婚和礼物场景的核心卖点。",
      evidence_url: "mock://raw_us_021",
    },
    {
      region: "southeast_asia",
      topic: "social",
      strategic_vertical: "overseas_retail_channels",
      canonical_event_key: "sea_livestream_jewellery_2026_q2",
      primary_source_id: "raw_sea_031",
      supporting_source_ids: ["raw_sea_032"],
      source_count: 2,
      importance_score: 0.6,
      confidence_score: 0.7,
      title: "东南亚直播电商珠宝类目升温",
      summary: "区域电商平台的珠宝直播间增长明显，轻金饰、转运珠和节日礼赠款成为年轻消费者高频互动品类。",
      evidence_url: "mock://raw_sea_031",
    },
    {
      region: "global",
      topic: "macro_gold",
      strategic_vertical: "gold_jewellery",
      canonical_event_key: "global_gold_volatility_2026_q2",
      primary_source_id: "raw_gl_041",
      supporting_source_ids: ["raw_gl_042"],
      source_count: 2,
      importance_score: 0.6,
      confidence_score: 0.72,
      title: "国际金价波动加剧压缩新品定价窗口",
      summary: "宏观避险情绪与汇率波动推高黄金价格波动，零售终端面临补货成本、促销节奏和消费者观望情绪的共同压力。",
      evidence_url: "mock://raw_gl_041",
    },
    {
      region: "germany",
      topic: "policy",
      strategic_vertical: "overseas_retail_channels",
      canonical_event_key: "de_supply_chain_due_diligence_2026_q2",
      primary_source_id: "raw_de_051",
      supporting_source_ids: [],
      source_count: 1,
      importance_score: 0.6,
      confidence_score: 0.46,
      title: "德国供应链尽责披露讨论升温",
      summary: "德国商业协会讨论提高进口消费品供应链尽责披露要求，珠宝与贵金属制品可能需要更完整的来源和加工链路说明。",
      evidence_url: "mock://raw_de_051",
    },
    {
      region: "china",
      topic: "social",
      strategic_vertical: "gold_jewellery",
      canonical_event_key: "cn_young_gold_gift_2026_q2",
      primary_source_id: "raw_cn_061",
      supporting_source_ids: ["raw_cn_062", "raw_cn_063"],
      source_count: 3,
      importance_score: 0.6,
      confidence_score: 0.8,
      title: "年轻消费者推动小克重金饰礼赠场景增长",
      summary: "社交媒体上小克重、可叠戴和有寓意的金饰内容传播增强，节日礼赠和自我奖励场景带动新品讨论。",
      evidence_url: "mock://raw_cn_061",
    },
    {
      region: "middle_east",
      topic: "macro_gold",
      strategic_vertical: "gold_jewellery",
      canonical_event_key: "me_gold_retail_expansion_2026_q2",
      primary_source_id: "raw_me_004",
      supporting_source_ids: ["raw_me_005"],
      source_count: 2,
      importance_score: 0.6,
      confidence_score: 0.68,
      title: "中东旅游消费带动高客单金饰需求",
      summary: "旅游复苏和商场客流增长提升中东金饰销售预期，高客单产品仍强，但年轻客群更关注设计感和可晒性。",
      evidence_url: "mock://raw_me_004",
    },
    {
      region: "japan",
      topic: "social",
      strategic_vertical: "watches",
      canonical_event_key: "jp_watch_collectors_2026_q2",
      primary_source_id: "raw_jp_071",
      supporting_source_ids: [],
      source_count: 1,
      importance_score: 0.6,
      confidence_score: 0.42,
      title: "日本复古腕表收藏社区活跃",
      summary: "复古腕表收藏社区讨论热度提升，但与当前黄金珠宝、ESG、实验室钻石和海外零售渠道战略关联有限。",
      evidence_url: "mock://raw_jp_071",
    },
    {
      region: "india",
      topic: "product",
      strategic_vertical: "gold_jewellery",
      canonical_event_key: "in_festival_lightweight_gold_2026_q2",
      primary_source_id: "raw_in_081",
      supporting_source_ids: ["raw_in_082"],
      source_count: 2,
      importance_score: 0.6,
      confidence_score: 0.69,
      title: "印度节庆轻量化金饰系列提前上新",
      summary: "印度品牌将节庆金饰系列前置发布，强调轻量化、年轻设计和可日常佩戴，以降低金价波动对购买决策的影响。",
      evidence_url: "mock://raw_in_081",
    },
  ];

  function parseStrategyKeywords(input) {
    if (Array.isArray(input)) return input.map(String).map((item) => item.trim()).filter(Boolean);
    return String(input || "")
      .split(/[,，、\n]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  function normalizeText(value) {
    return String(value || "").toLowerCase().replace(/_/g, " ");
  }

  function unique(items) {
    return Array.from(new Set(items.filter(Boolean)));
  }

  function expandStrategyKeywords(keywords) {
    const expanded = {};
    keywords.forEach((keyword) => {
      const direct = normalizeText(keyword);
      expanded[keyword] = unique([direct, ...(STRATEGY_EXPANSION[keyword] || [])]);
    });
    return expanded;
  }

  function countHits(text, terms) {
    return terms.reduce((sum, term) => {
      const normalized = normalizeText(term);
      if (!normalized) return sum;
      return sum + (text.includes(normalized) ? 1 : 0);
    }, 0);
  }

  function clamp(value, min = 0, max = 1) {
    return Math.max(min, Math.min(max, value));
  }

  function round(value) {
    return Math.round(value * 100) / 100;
  }

  function classifyImpact(text, card, relevanceScore) {
    const riskHits = IMPACT_PATHS.filter((path) => countHits(text, path.risk || []) > 0);
    const opportunityHits = IMPACT_PATHS.filter((path) => countHits(text, path.opportunity || []) > 0);
    const confidence = Number(card.confidence_score || 0);
    const sourceCount = Number(card.source_count || 0);

    if (relevanceScore < 0.42 || confidence < 0.42) return "watch";
    if (normalizeText(card.topic).includes("competition") && riskHits.length > 0) return "risk";
    if (riskHits.length > opportunityHits.length && relevanceScore > 0.48) return "risk";
    if (opportunityHits.length >= riskHits.length && relevanceScore > 0.48) return "opportunity";
    if (sourceCount <= 1 && confidence < 0.55) return "watch";
    return "watch";
  }

  function findImpactPaths(text, impactType) {
    const paths = IMPACT_PATHS.filter((path) => {
      const terms = impactType === "risk" ? path.risk : path.opportunity || path.risk;
      return countHits(text, terms || []) > 0;
    }).map((path) => path.label);
    return unique(paths).slice(0, 3);
  }

  function getAffectedLevels(impactType, impactScore, urgency) {
    if (impactScore >= 0.7 && urgency === "high") return ["A", "B", "C"];
    if (impactType === "watch") return ["B", "C"];
    if (impactScore >= 0.62) return ["A", "B", "C"];
    return ["B", "C"];
  }

  function analyzeCard(card, strategyKeywords) {
    const expanded = expandStrategyKeywords(strategyKeywords);
    const text = normalizeText([
      card.region,
      card.topic,
      card.strategic_vertical,
      card.title,
      card.summary,
    ].join(" "));

    const matchedByStrategy = {};
    let totalHits = 0;
    Object.entries(expanded).forEach(([keyword, terms]) => {
      const hits = terms.filter((term) => text.includes(normalizeText(term)));
      matchedByStrategy[keyword] = hits;
      totalHits += hits.length;
    });

    const metadataBoost = [
      normalizeText(card.strategic_vertical).includes("gold") ? 0.08 : 0,
      normalizeText(card.strategic_vertical).includes("overseas") ? 0.08 : 0,
      Number(card.source_count || 0) > 1 ? 0.06 : 0,
      Number(card.confidence_score || 0) >= 0.7 ? 0.05 : 0,
    ].reduce((sum, value) => sum + value, 0);

    const relevanceScore = round(clamp(0.16 + totalHits * 0.075 + metadataBoost));
    const impactType = classifyImpact(text, card, relevanceScore);
    const confidence = Number(card.confidence_score || 0);
    const sourceStrength = clamp(Number(card.source_count || 0) / 4);
    const impactScore = round(clamp(relevanceScore * 0.48 + Number(card.importance_score || 0.6) * 0.24 + confidence * 0.2 + sourceStrength * 0.08));
    const urgency = impactScore >= 0.72 || (impactType === "risk" && confidence >= 0.68) ? "high" : impactScore >= 0.55 ? "medium" : "low";
    const impactPaths = findImpactPaths(text, impactType);
    const matchedKeywords = unique(Object.entries(matchedByStrategy).flatMap(([keyword, hits]) => (hits.length ? [keyword, ...hits] : [])));
    const affectedLevels = getAffectedLevels(impactType, impactScore, urgency);

    return {
      ...card,
      relevance_score: relevanceScore,
      impact_score: impactScore,
      impact_type: impactType,
      urgency,
      affected_level: affectedLevels,
      matched_keywords: matchedKeywords,
      impact_paths: impactPaths.length ? impactPaths : ["外部环境观察"],
      reasoning_summary: buildReasoning(card, relevanceScore, impactType, matchedKeywords, confidence),
      suggested_actions: buildActions(card, impactType),
    };
  }

  function buildReasoning(card, relevanceScore, impactType, matchedKeywords, confidence) {
    const typeLabel = impactType === "risk" ? "风险" : impactType === "opportunity" ? "机会" : "观察";
    const keywordText = matchedKeywords.slice(0, 5).join("、") || "弱匹配";
    const confidenceText = confidence >= 0.7 ? "来源交叉验证较强" : confidence >= 0.55 ? "来源验证中等" : "来源验证仍偏弱";
    return `与战略关键词 ${keywordText} 相关，相关性 ${relevanceScore}；当前判断为${typeLabel}，${confidenceText}。`;
  }

  function buildActions(card, impactType) {
    const vertical = card.strategic_vertical || "相关业务线";
    if (impactType === "risk") {
      return [
        `请 ${vertical} 负责人复核该事件是否影响定价、库存或供应节奏。`,
        "补充同区域竞品和政策信号，避免基于单一外部信息做决策。",
      ];
    }
    if (impactType === "opportunity") {
      return [
        `请 ${vertical} 团队评估是否形成区域试点或商品专题。`,
        "将该信号加入下轮选品、渠道和营销主题讨论。",
      ];
    }
    return [
      "维持观察，等待更多来源确认后再升级为风险或机会。",
      "保留事件 key，后续出现同类信息时自动聚合。",
    ];
  }

  function groupByEvent(cards) {
    return cards.reduce((groups, card) => {
      const key = card.canonical_event_key || `${card.region}:${card.topic}:${card.strategic_vertical}`;
      if (!groups[key]) groups[key] = [];
      groups[key].push(card);
      return groups;
    }, {});
  }

  function buildInsightTitle(group) {
    const top = group.slice().sort((a, b) => b.impact_score - a.impact_score)[0];
    const region = regionLabel(top.region);
    const vertical = verticalLabel(top.strategic_vertical);
    if (top.impact_type === "risk") {
      if (top.impact_paths.includes("竞争加剧")) return `${region}本地竞品动作正在挤压${vertical}的年轻客群窗口`;
      if (top.impact_paths.includes("政策合规")) return `${region}${vertical}需要提前关注材料追溯与合规披露压力`;
      if (top.impact_paths.includes("供应链冲击")) return `${region}${vertical}可能受到供应链和成本波动影响`;
      return `${region}${vertical}出现需要升级关注的外部风险`;
    }
    if (top.impact_type === "opportunity") {
      if (top.impact_paths.includes("产品机会")) return `${region}${vertical}出现可转化为新品或价格带实验的机会`;
      if (top.impact_paths.includes("渠道增长")) return `${region}${vertical}出现支持低成本增长试点的渠道信号`;
      if (top.impact_paths.includes("ESG增长")) return `${region}ESG材料要求正在变成${vertical}的渠道准入机会`;
      if (top.impact_paths.includes("消费趋势")) return `${region}年轻消费趋势正在抬升${vertical}的内容与礼赠场景`;
      return `${region}${vertical}出现可进入增长实验池的外部机会`;
    }
    return `${region}${vertical}已有外部弱信号，建议保留观察而非立即行动`;
  }

  function regionLabel(region) {
    const labels = {
      middle_east: "中东",
      southeast_asia: "东南亚",
      europe: "欧洲",
      us: "美国",
      china: "中国",
      germany: "德国",
      india: "印度",
      japan: "日本",
      global: "全球",
    };
    return labels[region] || region || "相关地区";
  }

  function verticalLabel(vertical) {
    const labels = {
      gold_jewellery: "黄金珠宝业务",
      overseas_retail_channels: "海外零售渠道",
      lab_grown_diamond: "实验室钻石业务",
      watches: "腕表业务",
    };
    return labels[vertical] || vertical || "相关业务";
  }

  function summarizeEvidence(group) {
    const sources = unique(group.flatMap((card) => [card.primary_source_id, ...(card.supporting_source_ids || [])]));
    const topics = unique(group.map((card) => card.topic));
    return `${group.length} 张情报卡，覆盖 ${topics.join("、")}，关联 ${sources.length} 个 raw_source。`;
  }

  function buildSourceCards(group) {
    return group.map((card) => ({
      title: card.title,
      primary_source_id: card.primary_source_id,
      supporting_source_ids: card.supporting_source_ids || [],
      source_ids: unique([card.primary_source_id, ...(card.supporting_source_ids || [])]),
      topic: card.topic,
      region: card.region,
      strategic_vertical: card.strategic_vertical,
      canonical_event_key: card.canonical_event_key,
      evidence_url: card.evidence_url,
      confidence_score: card.confidence_score,
    }));
  }

  function aggregateInsights(analyzedCards) {
    const groups = Object.values(groupByEvent(analyzedCards));
    return groups
      .map((group) => {
        const top = group.slice().sort((a, b) => b.impact_score - a.impact_score)[0];
        const avgRelevance = round(group.reduce((sum, card) => sum + card.relevance_score, 0) / group.length);
        const avgImpact = round(group.reduce((sum, card) => sum + card.impact_score, 0) / group.length);
        const impactType = top.impact_type;
        const levels = unique(group.flatMap((card) => card.affected_level));
        const evidence = summarizeEvidence(group);
        const sourceCards = buildSourceCards(group);
        const titles = sourceCards.map((card) => card.title).slice(0, 3);
        return {
          insight_id: top.canonical_event_key,
          title: buildInsightTitle(group),
          region: top.region,
          strategic_vertical: top.strategic_vertical,
          impact_type: impactType,
          urgency: top.urgency,
          relevance_score: avgRelevance,
          impact_score: avgImpact,
          confidence_score: round(Math.max(...group.map((card) => Number(card.confidence_score || 0)))),
          affected_level: levels,
          combined_evidence: evidence,
          source_ids: unique(group.flatMap((card) => [card.primary_source_id, ...(card.supporting_source_ids || [])])),
          source_cards: sourceCards,
          strategic_impact: buildStrategicImpact(top, titles, evidence),
          suggested_actions: buildInsightActions(top, impactType),
          cards: group.map((card) => card.primary_source_id),
        };
      })
      .sort((a, b) => b.impact_score - a.impact_score);
  }

  function buildStrategicImpact(top, titles, evidence) {
    return `${top.region} 的 ${top.strategic_vertical} 出现外部变化：${titles.join("；")}。${evidence} 该信号可能影响集团在该方向的资源关注度、渠道节奏和业务预案。`;
  }

  function buildInsightActions(top, impactType) {
    if (impactType === "risk") {
      return [
        "建立 48 小时内的外部信号复核清单，确认是否需要升级到集团层。",
        "业务端口同步检查商品、渠道和供应链暴露面。",
        "地区负责人补充当地竞品、政策或消费者反馈。",
      ];
    }
    if (impactType === "opportunity") {
      return [
        "筛选可低成本试点的商品、渠道或地区场景。",
        "收集竞品动作和消费者反馈，形成一页式机会判断。",
        "将该信号纳入下一轮区域增长实验池。",
      ];
    }
    return [
      "维持观察并等待更多来源进入同一 canonical_event_key。",
      "暂不建议升级为集团行动，但保留在业务例会中跟踪。",
    ];
  }

  function buildBriefs(insights) {
    const urgent = insights.filter((item) => item.impact_score >= 0.62 && item.urgency !== "low");
    return {
      A: urgent
        .filter((item) => item.affected_level.includes("A"))
        .slice(0, 4)
        .map((item) => ({
          title: item.title,
          focus: item.strategic_impact,
          board_note: item.impact_type === "risk" ? "建议集团层关注潜在风险升级。" : "建议集团层关注可复制的增长机会。",
          evidence: item.combined_evidence,
          source_cards: item.source_cards,
          source_ids: item.source_ids,
        })),
      B: insights
        .filter((item) => item.affected_level.includes("B"))
        .slice(0, 6)
        .map((item) => ({
          title: item.title,
          business_impact: item.strategic_impact,
          todo: item.suggested_actions.slice(0, 2),
          evidence: item.combined_evidence,
          source_cards: item.source_cards,
          source_ids: item.source_ids,
        })),
      C: insights
        .filter((item) => item.affected_level.includes("C"))
        .slice(0, 6)
        .map((item) => ({
          title: item.title,
          local_signal: item.strategic_impact,
          todo: [item.suggested_actions[item.suggested_actions.length - 1], "结合当地渠道、竞品和消费者反馈补充人工确认。"],
          evidence: item.combined_evidence,
          source_cards: item.source_cards,
          source_ids: item.source_ids,
        })),
    };
  }

  function buildStrategyMap(insights) {
    return insights.map((item) => ({
      node_id: item.insight_id,
      region: item.region,
      strategic_vertical: item.strategic_vertical,
      status: item.impact_type,
      color: item.impact_type === "risk" ? "red" : item.impact_type === "opportunity" ? "green" : "gray",
      urgency: item.urgency,
      impact_score: item.impact_score,
      label: item.title,
      linked_cards: item.cards,
      source_ids: item.source_ids,
    }));
  }

  function runPipeline(input) {
    const strategyKeywords = parseStrategyKeywords(input.strategyKeywords || DEFAULT_STRATEGY);
    const cards = input.cards || MOCK_CARDS;
    const analyzedCards = cards.map((card) => analyzeCard(card, strategyKeywords));
    const insights = aggregateInsights(analyzedCards);
    const briefs = buildBriefs(insights);
    const strategyMap = buildStrategyMap(insights);
    return {
      strategy_keywords: strategyKeywords,
      generated_at: new Date().toISOString(),
      cards: analyzedCards,
      insights,
      briefs,
      strategy_map: strategyMap,
      metrics: {
        card_count: analyzedCards.length,
        relevant_count: analyzedCards.filter((card) => card.relevance_score >= 0.42).length,
        risk_count: analyzedCards.filter((card) => card.impact_type === "risk").length,
        opportunity_count: analyzedCards.filter((card) => card.impact_type === "opportunity").length,
        watch_count: analyzedCards.filter((card) => card.impact_type === "watch").length,
      },
    };
  }

  return {
    DEFAULT_STRATEGY,
    MOCK_CARDS,
    parseStrategyKeywords,
    expandStrategyKeywords,
    analyzeCard,
    aggregateInsights,
    buildBriefs,
    buildStrategyMap,
    runPipeline,
  };
});
