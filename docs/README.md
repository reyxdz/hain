# Hain developer documentation

Docs are split by **purpose**, not by feature. Each folder answers one kind of question.

| Folder                                | Answers                             | Write here when                                            |
| ------------------------------------- | ----------------------------------- | ---------------------------------------------------------- |
| [Product](./product/mvp-scope.md)     | What are we building, and what not? | The scope changes                                          |
| [Getting started](./getting-started/) | How do I get this running?          | The setup steps change                                     |
| [Guides](./guides/)                   | How do I do X?                      | You did something others will need to repeat               |
| [Reference](./reference/)             | What is the exact name or value?    | You add an endpoint, table, variable or command            |
| [Explanation](./explanation/)         | Why is it shaped like this?         | You understand a limit others don't                        |
| [Decisions](./decisions/)             | Why this and not that?              | You make a choice that is expensive to undo                |
| [Plans](./plans/)                     | How do we build this one thing?     | You're about to build something with several steps         |
| [Handoffs](./handoffs/)               | How exactly do I do this issue?     | You brief someone else to do an issue from start to finish |

The design system lives next to the code it governs: [`apps/web/DESIGN.md`](../apps/web/DESIGN.md).

## The rule that keeps this useful

**Write the why, the rules, and what the code can't show.** Don't list files or repeat what a function does. That is wrong within a month, and the code already says it.

- One topic lives in one place.
- If a change makes a doc wrong, fix the doc in the same pull request.
- Decisions and finished plans are never deleted. They are marked as superseded or complete.

## Index

**Getting started:** [Local setup](./getting-started/local-setup.md)

**Guides**

- [Open a pull request](./guides/open-a-pull-request.md)
- [Release to production](./guides/release-to-production.md)
- [Change the database](./guides/change-the-database.md)
- [Check a screen in a browser](./guides/check-a-screen-in-a-browser.md)

**Reference:** [API](./reference/api.md) · [Commands](./reference/commands.md) · [Environment variables](./reference/environment.md) · [Deployments](./reference/deployments.md)

**Explanation**

- [Architecture](./explanation/architecture.md)
- [Operating constraints](./explanation/constraints.md)
- [Order lifecycle](./explanation/order-lifecycle.md)
- [Multi-tenancy](./explanation/multi-tenancy.md)
