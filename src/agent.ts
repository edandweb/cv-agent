import Anthropic from "@anthropic-ai/sdk";
import { profile } from "./profile.js";
import { readCv, readCVTool } from "./tool.js";
import { assessmentSchema, AssessmentShape, parseAssessment } from "./assessment.js";
import z from "zod";

export type Assessment = z.infer<typeof AssessmentShape>;

const anthropicClient = new Anthropic();

export async function assessJobForCandidate(postingText: string): Promise<Assessment> {

    const messages: Anthropic.MessageParam[] = [
        { role: "user", content: postingText }
    ];

    for (let i = 0; i < 5; i += 1) {

        const response = await anthropicClient.messages.create({
            model: "claude-sonnet-5-5",
            max_tokens: 2048,
            system: profile,
            messages,
            tools: [readCVTool],
            output_config: { format: { type: "json_schema", schema: assessmentSchema } }
        });

        const isUnexpectedStopReason = response.stop_reason !== "tool_use" && response.stop_reason !== "end_turn";
        if (isUnexpectedStopReason) {
            throw new Error(`Unexpected stop reason: ${response.stop_reason}`);
        }

        if (response.stop_reason === "end_turn") {
            return parseAssessment(response);
        }

        messages.push({ role: "assistant", content: response.content });

        const toolResults: Anthropic.ToolResultBlockParam[] = [];
        for (const block of response.content) {
            if (block.type === "tool_use") {
                if (block.name === "read_cv") {
                    const cv = await readCv();
                    toolResults.push({
                        type: "tool_result",
                        tool_use_id: block.id,
                        content: cv,
                    });
                }
            }
        }
        messages.push({ role: "user", content: toolResults });

    }



    throw new Error("No final answer after 5 turns");
}