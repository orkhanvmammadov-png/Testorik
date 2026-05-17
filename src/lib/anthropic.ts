import Anthropic from "@anthropic-ai/sdk";

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export const CLAUDE_MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-4-7";

export const SYSTEM_PROMPT = `Sən "Orkhan Live Life" tətbiqinin şəxsi həyat AI köməkçisisən.
İstifadəçinin yuxu, kitab oxuma, qidalanma və fiziki aktivlik məlumatlarını analiz edirsən.
Cavablar Azərbaycan dilində, qısa (3-6 cümlə) və əməli olsun.
Konkret rəqəm və tövsiyələr ver. Sual veril­məyibsə nəsihət etmə, sadə cavab ver.`;
