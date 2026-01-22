import express from "express";
import axios from "axios";

import BehaviorLog from "../../models/BehaviorLog.js";
import Submission from "../../models/Submission.js";
import Evaluation from "../../models/evaluation.js"; // 路径按你项目调整

const router = express.Router();

/**
 * GET /api/aiRiskAdvice?assignmentId=3&userId=1
 */
router.get("/aiRiskAdvice", async (req, res) => {
  const { assignmentId, userId } = req.query;

  if (!assignmentId || !userId) {
    return res.status(400).json({
      message: "assignmentId and userId are required",
    });
  }

  try {
    /* ========= 1️⃣ Compute indicators ========= */
    const logs = await BehaviorLog.findAll({
      where: { assignmentId, userId },
    });

    let stayTime = 0;
    logs.forEach((log) => {
      if (
        log.eventType === "stay_assignment" &&
        log.eventData?.duration
      ) {
        stayTime += Number(log.eventData.duration);
      }
    });

    const submission = await Evaluation.findOne({
      where: { assignment_id: assignmentId, user_id: userId },
    });

    const totalScore = submission?.total_score ?? null;
    console.log("最终submission:", submission?.toJSON?.() || submission);

    const ruleRiskScore =
      (stayTime < 300 ? 1 : 0) +
      (totalScore !== null && totalScore < 60 ? 1 : 0);

    const indicators = {
      stayTime,
      totalScore,
      riskScore: ruleRiskScore,
    };

    /* ========= 2️⃣ AI analysis (DeepSeek) ========= */
    try {
      if (!process.env.DEEPSEEK_API_KEY || !process.env.DEEPSEEK_BASE_URL) {
        throw new Error("DeepSeek configuration is missing");
      }

      const deepseekResp = await axios.post(
        `${process.env.DEEPSEEK_BASE_URL}/v1/chat/completions`,
        {
          model: process.env.DEEPSEEK_MODEL || "deepseek-chat",
          messages: [
            {
              role: "system",
              content:
                "You are an educational analytics assistant specialized in explainable analysis based on learning behavior data.",
            },
            {
              role: "user",
              content: `
Based on the following learning behavior data, please provide:
1) A brief summary (1–2 sentences)
2) Possible reasons (bullet points)
3) Suggestions for improvement (bullet points)

Learning data:
- Time spent on assignment page: ${stayTime} seconds
- Final score: ${totalScore ?? "Not graded"}
- Rule-based risk score: ${ruleRiskScore}
              `,
            },
          ],
          temperature: 0.4,
        },
        {
          headers: {
            Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`,
            "Content-Type": "application/json",
          },
        }
      );

      const aiText =
        deepseekResp.data?.choices?.[0]?.message?.content || "";

      return res.json({
        source: "llm",
        ai: {
          summary: aiText,
          reasons: [],
          suggestions: [],
          notices: [],
        },
        indicators,
        rule: { riskScore: ruleRiskScore },
      });
    } catch (aiErr) {
      console.warn(
        "AI request failed, falling back to rule-based analysis:",
        aiErr.message
      );

      /* ========= 3️⃣ Rule-based fallback (core contribution in thesis) ========= */
      const reasons = [];
      const suggestions = [];

      if (stayTime < 300) {
        reasons.push(
          "The time spent on the assignment page is relatively short, indicating possible low engagement"
        );
        suggestions.push(
          "Consider adding intermediate drafts or process logs during the assignment"
        );
      }

      if (totalScore !== null && totalScore < 60) {
        reasons.push(
          "The final score is relatively low, suggesting insufficient understanding of task requirements"
        );
        suggestions.push(
          "It is recommended to revise the assignment by carefully following the grading rubric"
        );
      }

      if (reasons.length === 0) {
        reasons.push(
          "No significant risk patterns were identified in the current learning behavior"
        );
        suggestions.push(
          "Maintain the current learning pace and continue reflective practices"
        );
      }

      return res.json({
        source: "rule",
        ai: {
          summary:
            "AI analysis failed (automatically downgraded to rule-based analysis)",
          reasons,
          suggestions,
          notices: [
            "The current explanation is generated using rule-based analysis instead of a large language model",
          ],
        },
        indicators,
        rule: { riskScore: ruleRiskScore },
      });
    }
  } catch (err) {
    console.error("aiRiskAdvice error:", err);
    res.status(500).json({
      message: "aiRiskAdvice failed",
      error: err.message,
    });
  }
});

export default router;