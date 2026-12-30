# Website starter setup: "the PassPlus setup" (plan, 2026-12-04)

Rayyan's idea: an entrepreneurs path, plus a starter setup for building a website. It's based on the product playbook and shows how to connect GitHub, Vercel, Supabase, Stripe and the rest.

## What it is, and what it isn't

**It's not a code boilerplate.** That market is crowded:
- ShipFast at about $199,
- MakerKit at about $299 (already ships Claude Code rules and an MCP server),
- supastarter,
- free kits like nextjs/saas-starter and Open SaaS,
- Lovable's own template guides.

**It's an AI setup plus verification:**
- the skills and rules that make Claude or Codex build a product the right way,
- the guards that stop the classic mistakes,
- checks that prove each connection is actually set up right.

That fits what RePlEx is: a tester, not another kit.

## What's in it

| Part | Contents |
|---|---|
| **Skills** | The product playbook, generalized from Rayyan's version into lessons "from PassPlus". Plus eaaa-workflow, and frontend-design if it passes the Lab. |
| **Guards** | The EAAA command and secret guards, plus the pre-commit secret scan |
| **Rules file** | A CLAUDE.md / AGENTS.md template with the anti-slop and UI-tells rules |
| **Connectors** | GitHub (private repo from day one), Vercel MCP, and Supabase MCP limited to the database and docs tool groups to keep context small. Stripe through its CLI. |
| **Launch plan** | The playbook's five questions: first 1,000 users, tracking plan, price and ceiling, constants file, design system |

## Connect, then verify

Each connection gets a check RePlEx can run, by hand in the MVP and automated through the companion later:

| Connection | Verify |
|---|---|
| Supabase | Every table has row-level security, no policy is just `true`, and the service-role key is only used on the server |
| API routes | An unauthenticated request to each private route returns nothing |
| Stripe | A webhook with a bad signature is rejected, duplicate events are handled, `charge.refunded` revokes access, and test and live keys aren't mixed |
| Analytics | Loads only in production, every link carries UTMs, the payment domain is excluded as a referrer |
| Email | Promotional mail has a postal address and one-click unsubscribe. Send endpoints are rate-limited. |
| Free tiers | A scheduled ping keeps Supabase from pausing |

These checks are drawn from the playbook, plus Supabase's own vibe-coding checklist and common pre-launch audit lists.

## Entrepreneurs: a path, not a separate product

"I'm building a product" becomes an onboarding path through features that already exist:
1. Pick the website starter.
2. Connect and verify.
3. Fill in the launch plan.
4. See the project map.
5. Use the factory for anything else you add.

There's no separate entrepreneurs app.

## Lab test before calling it "tested"

Run Lab tasks with and without the setup, for example "add Stripe checkout with a webhook" and "add a user progress table". Check the result automatically:
- webhook signature check present,
- RLS on new tables,
- no secret keys in client code,
- UI-tells count.

Same pre-registered verdict rules.

## Open decisions for Rayyan

- PassPlus numbers stay private (Rayyan, 2026-12-04). Public wording: "Built by a solo founder whose product has reached thousands of visitors and has paying customers." Say visitors, not users (signups are about 500).
- Should Gate B measure usage first (setups installed, checks run, return visits), with payment as a secondary signal?
