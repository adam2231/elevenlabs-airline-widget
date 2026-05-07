# ElevenLabs Widget (Embed)

To point the widget at a specific ElevenLabs agent, set the agent id on the embed script tag:

```html
<script
	src="https://YOUR_WIDGET_DOMAIN/embed.js"
	data-agent-id="agent_9201kqa537vhfsr8tjxaxdwqfc6r"
></script>
```

Notes:
- `data-agent-id` controls which agent is used in embed mode.
- The backend still needs `ELEVENLABS_API_KEY` set (see .env.example).

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
