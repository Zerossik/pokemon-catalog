import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { ThemeProvider } from "next-themes"
import "./index.css"
import App from "./App.tsx"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* Ключ сховища, атрибут і тема за замовчуванням повторені в скрипті
        index.html. Змінюєте тут — змініть і там. */}
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      // Скрипт next-themes у клієнтському рендері React не виконує і пише
      // помилку в консоль. Тему до першого малювання ставить скрипт в index.html,
      // тому робимо скрипт next-themes блоком даних.
      scriptProps={{ type: "application/json" }}
    >
      <App />
    </ThemeProvider>
  </StrictMode>
)
