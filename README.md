# Background Image Remover (Client-side React App)

This is a simple web app that removes backgrounds from images in the browser using TensorFlow.js and the BodyPix model.

Features
- Upload images (drag & drop or file select)
- Remove background client-side (no file upload to a server)
- Download transparent PNG
- Simple, responsive UI

How to run (frontend only)

1. Install dependencies
```bash
cd fullstack
npm install
```
2. Start dev server
```bash
npm run dev
```
3. Open http://localhost:5173 (or as shown by Vite)

Notes
- This implementation uses the BodyPix model which works best on images with humans or well-defined foreground subject.
- If you need a server-side solution or support for arbitrary objects, consider using server-side models (U-2-Net) or an API like remove.bg.

License
MIT
# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
"# BG-Remover" 
