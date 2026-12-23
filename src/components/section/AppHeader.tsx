import { ThemeToggle } from "../ui/ThemeToggle";

export function AppHeader() {
  return (
    <header className="mast">
      <a className="brand" href="#top">
        asius.
      </a>
      <ThemeToggle />
    </header>
  );
}
