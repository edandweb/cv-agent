# Backlog

Improvements identified but not done yet. Each one is small.

## Error handling

- [ ] Add a custom error class, `AssessmentParseError`, that carries the response content, in place of a plain `Error` with a `cause` object.
- [ ] Print the error's `cause` in `main.ts`, so a parsing or validation failure shows what the model returned.
- [ ] Add context to the "Unexpected stop reason" and "No text block" errors: the round number and the block types received.
- [ ] Raise `max_tokens` or ask for shorter answers: the Datarails run used 1,444 of 2,048 output tokens.
- [ ] Update `data/cv.md` with the current CV: the Datarails run reported no evidence of building an agent.

## Readability

- [ ] Extract `handleToolUse` from the loop in `agent.ts`: save the model's request, run the tool, add the result to the messages.

## Evaluation

- [ ] Run the agent on five real job postings, record what was wrong in each assessment and what was changed in the prompt, and add the notes to the README.