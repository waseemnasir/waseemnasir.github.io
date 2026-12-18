// A project's name. When it is the one being shown, its first letter is written
// by hand instead of set in type. CSS draws that letter, so the name is in the
// page only once.
export function ProjectName({ children }: { children: string }) {
  return (
    <span className="project-name" data-letter={children[0]}>
      <span className="initial">
        <span className="cap" data-letter={children[0]} aria-hidden />
        <span className="set">{children[0]}</span>
      </span>
      <span className="rest">{children.slice(1)}</span>
    </span>
  )
}
