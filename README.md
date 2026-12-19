This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

Use Bun 1.5.0 and Node.js 22.22.2+, 24.15.0+ or 26+ (see `engines` for supported majors).

```bash
bun install --frozen-lockfile
bun dev
```

Run the checks from the project root:

```bash
bun run typecheck
bun run test --run
bun run test:tooling
bun run lint
bun run format:check
```

`bun run lint` applies the native rules in `bunfig.toml` and checks JS/TS formatting.
`bun run format:check` checks the whole repository, including Markdown and tracked reports.
Use `bun run format` to apply formatting. Run `bun run test:e2e` separately with Playwright browsers installed.

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
