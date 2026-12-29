# a11y-skills refinement

People review what the skills in [a11y-skills](https://github.com/designerzen/a11y-skills) produce, so that we can improve them. The first skill under review is `create-easy-read-figure`, which suggests pictures for Easy Read documents.

> **Make this repository private before you add any responses.** The `responses` folder is ignored by git until then, because comments can contain personal details.

## The 2 stages

| Stage | Who | What they look at | Use it to |
|---|---|---|---|
| 1. Compare answers | Easy Read writers, support staff, and specialists | Descriptions of pictures, on a web page | Remove misleading ideas before anyone makes pictures |
| 2. [Sessions with readers](./reader-sessions.md) | People with a learning disability, who are paid | Real pictures, in person or on a call | Find out what each picture really tells people |

Only stage 2 can show whether a picture works. Do not describe a picture as reader-tested after stage 1.

## Run stage 1

1. **Send the page** in [`pages`](./pages) to each reviewer. It is one file that opens in any browser and works offline. Allow about an hour, because there are about 8,000 words to read.
2. **Each reviewer sends back a file.** The page does not send anything itself, and does not ask for a name.
3. **Put the files in `responses`,** then add them up:

   ```sh
   node summarise.mjs responses
   ```

Reviewers are not told which answer is from which version, and the order is random. They may still guess, because the newer answers are shorter.

Start with 3 to 5 reviewers. Read the comments with them before you change a skill.

## Make a new page

You need Node.js 20 or later, and 2 result folders from [`tests/picture-scenarios`](https://github.com/designerzen/a11y-skills/tree/main/tests/picture-scenarios) in the skills repository.

```sh
R=../a11y-skills/tests/picture-scenarios/results
node build.mjs $R/2026-12-29-v1.1 $R/2026-12-29-v1.2 \
  --only S02,S07,S12,S16,S21,S26,S30,S38 \
  --warning "being kept in hospital, abuse, losing a home, and the police"
```

List any difficult subjects in `--warning`, so that reviewers can skip them.

Run the checks with `node --test`.
