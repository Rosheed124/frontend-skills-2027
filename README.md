# Ten frontend projects, one for each skill

Ten small, working projects by Rosheed Fagbenro. Each one shows a skill that frontend job adverts ask for going into 2027.

**Live site:** https://rosheed124.github.io/frontend-skills-2027/

| Skill | Project | What to look at in the code |
| --- | --- | --- |
| React | [Ajo savings circle planner](react-ajo-planner) | A reducer holds every rule, and state is saved on the device |
| TypeScript | [CGPA planner](typescript-cgpa-planner) | Allowed grades depend on the scale, and every possible answer must be handled |
| JavaScript, HTML and CSS | [Study timer](javascript-study-timer) | No framework, a container query, and a clock that stays right in background tabs |
| Working with APIs | [City weather](api-city-weather) | Retries, cancelled requests, checked data and saved answers |
| Next.js | [Law terms in plain English](nextjs-law-terms) | App Router, with one page built ahead of time for each term |
| Design systems | [The design system](design-system) | Shared tokens and components that measure their own colour contrast |
| Testing and CI/CD | [Job application tracker](testing-job-tracker) | Unit and browser tests, plus GitHub Actions |
| Performance | [50,000 rows, fast](performance-big-list) | Only the visible rows are drawn, and the speed shown is measured live |
| Accessibility | [Book a study room](accessibility-booking) | Works with a keyboard and has a labelled combobox and dialog |
| Building with AI | [Search by meaning](ai-meaning-search) | A small AI model runs inside the browser, with no API key |

## Run it

```bash
npm install                                  # Install the tools
npm install --prefix nextjs-law-terms        # Install the Next.js project's tools
npm run dev                                  # Open nine of the projects while you work on them
npm --prefix nextjs-law-terms run dev        # Open the Next.js project
```

## Check it

```bash
npm run typecheck                            # Look for type mistakes
npm test                                     # Run the unit tests
npm run build                                # Build the whole site
npm run e2e                                  # Run the browser and accessibility tests
```

The browser tests open every page on a laptop size and a phone size, in light and dark mode, and scan each one with axe. An automatic scan can't find every accessibility problem, so it doesn't replace testing with real people.

## How it was made

Built with Claude Code, an AI coding tool. Nearly every line has a comment that says what it does, because this is also for learning.

Weather data comes from [Open-Meteo](https://open-meteo.com/). The AI model is [all-MiniLM-L6-v2](https://huggingface.co/Xenova/all-MiniLM-L6-v2). The law terms are general meanings, not legal advice.
