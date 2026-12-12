import Anthropic from "@anthropic-ai/sdk";

export const assessmentSchema = {
    type: "object",
    properties: {
        apply: { type: "boolean", description: "Whether the candidate should apply" },
        gaps: { type: "array", items: { type: "string" }, description: "Requirements the CV does not support" },
        reason: { type: "string", description: "Why the candidate should or should not apply, in two or three sentences." },
        points_to_put_forward: { type: "array", items: { type: "string" }, description: "Experience from the CV that matches the posting's requirements, most relevant first" }
    },
    required: ["apply", "gaps", "reason", "points_to_put_forward"],
    additionalProperties: false,
} as const;

export type Assessment = {
    apply: boolean;
    reason: string;
    points_to_put_forward: string[];
    gaps: string[];
};

export const parseAssessment = (response: Anthropic.Message): Assessment => {
    const textBlock = response.content.find((block) => block.type === "text");
    if (!textBlock) {
        throw new Error("No text block in the final response");
    }
    return JSON.parse(textBlock.text) as Assessment;
};