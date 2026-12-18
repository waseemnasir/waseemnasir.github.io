// The little the page and the dots need to tell each other.
export const dots = {
  skill: 'frontend', // figure shown beside the CV
  figure: 'smarthire', // picture shown beside the project list
  query: 0, // question asked in the resume search
  onCount: null as null | ((n: number) => void),
  onTint: null as null | ((bar: string, page: string) => void),
  onClock: null as null | ((scene: string, minutes: number, dark: boolean) => void),
}
