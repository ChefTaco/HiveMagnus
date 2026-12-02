# Does an upgrade brief benefit from a second agent?

A developer can run the upgrade-brief starter locally. This candidate Studio study compares two ways of writing the same brief. The sources and company names in the exercise are fictional.

## Follow one correction

The archived demo brief said to run `snapshot-v1` before upgrading. Its own citation, signed amendment A1, requires `seal-snapshot` and retires the old command. The independent rubric marked five of six fields correct. A reviewer read that exact archived artifact alongside N1, N2 and A1, identified the incorrect field and cited the amendment. A producer used the review to revise the brief. All six fields passed, including the original upgrade order.

The review and revision used 15.537 seconds of summed task time, 1,951 input tokens and 843 output tokens. This was a deliberately seeded defect. Use it to learn how to inspect a correction. For an estimate of how often this team helps, use held-out inputs.

## Investigate the same mistake in Studio

Open **Deliverable Review**, choose the brief revision, then open its execution history. In the controlled cases, the source inventory and the first model request explain three different failures.

| Studio record | What the operator can conclude |
| --- | --- |
| The coordinator supplied only N1 and N2 | A1 was absent from that mission packet. |
| The packet listed A1, and the first model request marked it omitted | Context fitting removed A1 before that call. |
| A1 was retained, and the saved brief still prescribed `snapshot-v1` | The incorrect answer persisted despite the source being present. Its presence alone cannot identify the model’s reasoning. |

Use **Try a variation** on the last task and ask for the current prerequisite. The lab comparison returned `seal-snapshot` and preserved the original task journal, tool outcomes and artifact. **Save as evaluation** previews the redacted input and check. A controlled edition-selection study showed how a revision could fix the demonstration while regressing on a packet where the amendment changed the order only.

## Compare both workflows on held-out inputs

Two fresh fictional packets were each run twice on the same local model. Each pair received the same input and producer persona. One arm returned one producer answer. The other made three isolated calls for a draft, a review and a revision. A and B took turns going first. Each arm received a total ceiling of 18,000 input tokens, 1,536 output tokens and 180 seconds per packet. The three-call arm divided each ceiling equally among its calls. No solver received the answer key. A deterministic independent grader evaluated six factual and citation fields and whether the answer was a bare JSON object.

| Across four matched pairs | Solo producer | Producer and reviewer |
| --- | ---: | ---: |
| Elapsed time | 10.155 s | 48.070 s |
| Input tokens | 1,894 | 7,746 |
| Output tokens | 311 | 1,594 |
| Incorrect factual or citation fields | 0 | 0 |
| Final formatting defects | 1 | 3 |

The reviewer arm tied twice and regressed twice. It removed no final defects relative to solo, so cost per net correction is undefined for these four pairs. Inspect the first and last artifacts separately to understand improvements within an arm. This small study covers two distinct packets and one model. Times include the experiment driver's polling delay. No human participated in the measured turns.

| Pair | Solo seconds | Team seconds | Solo defects | Team defects |
| --- | ---: | ---: | ---: | ---: |
| 1 | 3.125 | 15.481 | 1 | 1 |
| 2 | 2.348 | 10.101 | 0 | 0 |
| 3 | 2.336 | 11.627 | 0 | 1 |
| 4 | 2.346 | 10.861 | 0 | 1 |

The retained first scoring protocol treated a fenced JSON object as six missing fields. These figures use protocol 2, which grades recoverable content separately from the formatting violation.

Download the [machine-readable measurements](./workflow-study.json) for the frozen definition digests, per-call token usage, field grades and paired differences.

## Repeat on Hive 3.22.0

On the released stack, the solo producer returned correct content in all four trials. Two answers failed the bare-JSON formatting check. The reviewer workflow produced correctly formatted answers in both of those trials and tied on the other two. Studio verified execution receipts for all 16 managed turns.

| Across four matched pairs | Solo producer | Producer and reviewer |
| --- | ---: | ---: |
| Elapsed time, including polling | 26.804 s | 29.998 s |
| Input tokens | 1,894 | 6,798 |
| Output tokens | 316 | 506 |
| Final formatting defects | 2 | 0 |

The release repeat and the original study favored different workflows on formatting. Both used two distinct held-out packets and one model. The [paired measurements](./workflow-study.json) retain both runs.
