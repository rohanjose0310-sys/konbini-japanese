import { createRoot } from 'react-dom/client'
import { App } from './App.tsx'
import './styles.css'

// Signs and price tags are painted with the pixel font, so it has to be ready first.
await document.fonts.load('16px DotGothic16', 'まちかどAa').catch(() => [])
createRoot(document.getElementById('root')!).render(<App />)
