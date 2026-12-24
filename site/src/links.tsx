import "./links.css";

const all = [
  ["./index.html", "Control room"],
  ["./observatory.html", "Observatory"],
  ["./components.html", "Components"],
  ["https://github.com/mutatedplague/gridcom-ui", "GitHub"],
] as const;

/** One quiet line under a full screen, to get to the others. */
export const Links = ({ here }: { here: (typeof all)[number][1] }) => (
  <nav className="links" aria-label="Gridcom UI">
    <b>Gridcom UI</b>
    {all.map(([to, name]) => <a key={to} href={to} aria-current={name === here ? "page" : undefined}>{name}</a>)}
  </nav>
);
