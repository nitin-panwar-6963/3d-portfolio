# Nitin Panwar — Cloud & DevOps Portfolio

Interactive 3D portfolio for **Nitin Panwar**, Cloud & DevOps Engineer (AWS · Kubernetes · Docker · Terraform · Ansible · Jenkins).

Built with Next.js, Tailwind, GSAP, Framer Motion and a Spline 3D keyboard.
Based on the open-source 3D portfolio template by Naresh Khatri (MIT License).

## Run locally

```bash
npm install     # or pnpm install
npm run dev
```

Open http://localhost:3000

## Where to edit your content

| What | File |
| --- | --- |
| Name, email, phone, social links, site URL, resume path | `src/data/config.ts` |
| 3D keyboard skills + Experience | `src/data/constants.ts` |
| Projects (cards + popup content) | `src/data/projects.tsx` |
| About page (summary, education, certifications) | `src/app/about/page.tsx` |
| Profile photo | replace `public/assets/me.jpg` |
| Resume PDF | replace `public/Nitin_Panwar_Cloud_DevOps_Engineer_Resume.pdf` |
| Blog posts | `src/content/blogs/*.mdx` |

## Contact form

The contact form uses Resend. Create a `.env.local` file:

```
RESEND_API_KEY=your_key_here
```

## 3D scene

The background is a procedural Three.js tree (`src/components/animated-background.tsx`, tree generator in
`src/components/tree/build-tree.ts`): gnarled trunk, roots, branches, thousands of leaves, a mossy mound with grass,
fireflies and drifting leaves. The 24 skills grow on the branches as fruits (dark tile with the real logo), hang for a while,
fall to the ground, splash and grow back. Tap a fruit to harvest it; use the domain pills to highlight one domain.

- Skill names, colors and descriptions: `src/data/constants.ts`
- Logo shapes (SVG paths): `src/data/tech-logos.ts`
- Change the tree shape with the seed in `buildTree(11, 24)`.
- The site is locked to the dark theme (`forcedTheme="dark"` in `src/components/providers.tsx`).

## Docker

```bash
# production image (small, standalone build)
docker build -t portfolio .
docker run -d -p 3000:3000 -e RESEND_API_KEY=your_key portfolio

# or with compose
docker compose up -d --build
# dev mode with hot reload
docker compose --profile dev up portfolio-dev
```

If you get "port is already allocated", an old container is using port 3000:
`docker ps` then `docker stop <id>`, or run with `-p 3001:3000`.

## Deploy on Vercel

1. Push this project to a GitHub repo named `3d-portfolio` (or change `githubRepo` in `src/data/config.ts`).
2. On vercel.com choose **Add New, Project**, import the repo (Framework: Next.js is auto-detected).
3. Add the environment variable `RESEND_API_KEY` (Settings, Environment Variables), then deploy.
4. Put your real URL in `site` in `src/data/config.ts` and push again.
