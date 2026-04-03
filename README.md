# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.



```json
src/
├── api/               # Configuración de cliente HTTP y endpoints
├── assets/            # Imágenes, fuentes, estilos globales
├── components/        # Componentes reutilizables (UI, layout)
├── contexts/          # Contextos globales (Auth, Theme, etc.)
├── hooks/             # Custom hooks reutilizables
├── layouts/           # Layouts que envuelven páginas (ej. LayoutPrincipal)
├── pages/             # Páginas (vistas) organizadas por funcionalidad
│   ├── auth/          # Páginas de autenticación (Login, Register)
│   ├── dashboard/     # Páginas del panel principal
│   └── ...
├── routes/            # Definición de rutas y componentes de protección
├── services/          # Lógica de negocio y comunicación con API
├── utils/             # Funciones helper, constantes, formatos
└── App.jsx            # Componente raíz
```