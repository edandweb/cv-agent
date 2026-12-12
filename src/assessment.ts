import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";

export const AssessmentShape = z.object({
    apply: z.boolean().describe("Whether the candidate should apply"),
    gaps: z.array(z.string()).describe("Requirements the CV does not support"),
    reason: z.string().describe("Why the candidate should or should not apply, in two or three sentences."),
    points_to_put_forward: z.array(z.string()).describe("Experience from the CV that matches the posting's requirements, most relevant first")
});

export const assessmentSchema = z.toJSONSchema(AssessmentShape);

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

    let parsedAssessment: unknown;

    try {
        parsedAssessment = JSON.parse(textBlock.text);
    } catch (error) {
        throw new Error("Failed to parse assessment", {
            cause: { error, content: response.content },
        });
    }

    const result = AssessmentShape.safeParse(parsedAssessment);
    if (!result.success) {
        throw new Error("Parsed assessment does not match schema", {
            cause: { issues: result.error.issues, content: response.content },
        });
    }

    return result.data;
};