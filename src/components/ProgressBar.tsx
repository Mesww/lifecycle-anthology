import type { CSSProperties } from 'react'
import { useScrollProgress } from '../hooks/useScrollProgress'

interface ProgressStyle extends CSSProperties {
  '--progress': number
}

export function ProgressBar(): React.JSX.Element {
  const progress = useScrollProgress()
  const style: ProgressStyle = { '--progress': progress }
  return <div aria-hidden="true" className="scroll-progress" style={style} />
}
