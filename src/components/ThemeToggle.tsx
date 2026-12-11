import { Monitor, Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const THEME_OPTIONS = [
  { value: "light", label: "Світла тема", Icon: Sun },
  { value: "system", label: "Системна тема", Icon: Monitor },
  { value: "dark", label: "Темна тема", Icon: Moon },
] as const

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()

  return (
    <ToggleGroup
      type="single"
      variant="outline"
      aria-label="Тема"
      // Поза ThemeProvider theme = undefined: тоді жодна кнопка не вибрана.
      value={theme ?? ""}
      onValueChange={(value) => {
        // Клік по вже вибраній кнопці дає "": вибір не знімаємо.
        if (value !== "") setTheme(value)
      }}
      className="shrink-0"
    >
      {THEME_OPTIONS.map(({ value, label, Icon }) => (
        <ToggleGroupItem
          key={value}
          value={value}
          aria-label={label}
          title={label}
          // Стандартний фон вибраної кнопки (accent) у світлій темі майже не видно.
          className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:hover:bg-primary/90 data-[state=on]:hover:text-primary-foreground"
        >
          <Icon />
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
