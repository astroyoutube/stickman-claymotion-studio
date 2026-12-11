import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'

type SceneStyle = 'stickman' | 'clay'
type Scene = {
  id: number
  title: string
  text: string
  style: SceneStyle
  duration: number
  color: string
}

const initialScenes: Scene[] = [
  { id: 1, title: 'The Open Door', text: 'A small stickman opened a door and found an entire universe waiting for him.', style: 'stickman', duration: 5, color: '#f5a623' },
  { id: 2, title: 'Clay Adventure', text: 'He stepped forward with courage, while the colorful world began to move around him.', style: 'clay', duration: 7, color: '#ef6a5b' },
  { id: 3, title: 'The New Horizon', text: 'Every journey begins with one brave step into the unknown.', style: 'stickman', duration: 6, color: '#6f78ff' },
]

const languages = [
  { name: 'English (US)', code: 'en-US' },
  { name: 'English (UK)', code: 'en-GB' },
  { name: 'Hindi', code: 'hi-IN' },
  { name: 'Spanish', code: 'es-ES' },
  { name: 'French', code: 'fr-FR' },
  { name: 'German', code: 'de-DE' },
  { name: 'Japanese', code: 'ja-JP' },
  { name: 'Arabic', code: 'ar-SA' },
]

function drawScene(canvas: HTMLCanvasElement, scene: Scene, progress: number) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const w = canvas.width
  const h = canvas.height
  const drift = progress * 80

  const sky = ctx.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, '#17182e')
  sky.addColorStop(0.68, '#31345d')
  sky.addColorStop(1, '#b47a54')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)

  ctx.fillStyle = 'rgba(255, 226, 171, .18)'
  ctx.beginPath()
  ctx.arc(w * 0.78 - drift * 0.12, h * 0.23, h * 0.1, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#8b6a79'
  ctx.beginPath()
  ctx.moveTo(0, h * 0.68)
  ctx.quadraticCurveTo(w * 0.18, h * 0.54, w * 0.38, h * 0.72)
  ctx.quadraticCurveTo(w * 0.62, h * 0.5, w, h * 0.7)
  ctx.lineTo(w, h)
  ctx.lineTo(0, h)
  ctx.fill()

  ctx.fillStyle = '#31243a'
  ctx.fillRect(w * 0.09, h * 0.52, w * 0.18, h * 0.36)
  ctx.fillStyle = '#dba567'
  ctx.fillRect(w * 0.12, h * 0.57, w * 0.12, h * 0.31)
  ctx.fillStyle = '#1b1b2d'
  ctx.fillRect(w * 0.12, h * 0.57, w * 0.12, h * 0.31)
  ctx.fillStyle = scene.color
  ctx.fillRect(w * 0.132, h * 0.59, w * 0.096, h * 0.29)

  const x = w * (0.43 + 0.14 * progress)
  const y = h * 0.72
  ctx.lineWidth = 10
  ctx.strokeStyle = scene.style === 'clay' ? '#f7b267' : '#f8f5ec'
  ctx.fillStyle = scene.style === 'clay' ? '#f7b267' : '#f8f5ec'
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.arc(x, y - h * 0.22, h * 0.055, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(x, y - h * 0.17)
  ctx.lineTo(x, y - h * 0.04)
  ctx.moveTo(x, y - h * 0.13)
  ctx.lineTo(x - h * 0.09, y - h * 0.04)
  ctx.moveTo(x, y - h * 0.13)
  ctx.lineTo(x + h * 0.1, y - h * 0.02)
  ctx.moveTo(x, y - h * 0.04)
  ctx.lineTo(x - h * 0.07, y + h * 0.07)
  ctx.moveTo(x, y - h * 0.04)
  ctx.lineTo(x + h * 0.08, y + h * 0.07)
  ctx.stroke()

  const vignette = ctx.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, w * 0.7)
  vignette.addColorStop(0, 'rgba(0,0,0,0)')
  vignette.addColorStop(1, 'rgba(0,0,0,.5)')
  ctx.fillStyle = vignette
  ctx.fillRect(0, 0, w, h)
}

function Icon({ name }: { name: string }) {
  const icons: Record<string, string> = {
    grid: '▦', text: 'T', image: '◇', audio: '♫', video: '▶',
    upload: '↥', export: '⇩', play: '▶', rewind: '⟲',
  }
  return <span aria-hidden="true">{icons[name]}</span>
}

function App() {
  const [scenes, setScenes] = useState(initialScenes)
  const [selectedId, setSelectedId] = useState(1)
  const [language, setLanguage] = useState('en-US')
  const [speed, setSpeed] = useState(1)
  const [pitch, setPitch] = useState(1)
  const [subtitles, setSubtitles] = useState(true)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [exporting, setExporting] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number | null>(null)
  const selected = scenes.find((scene) => scene.id === selectedId) ?? scenes[0]

  useEffect(() => {
    const canvas = canvasRef.current
    if (canvas) drawScene(canvas, selected, progress)
  }, [selected, progress])

  useEffect(() => {
    if (!playing) return
    let start: number | null = null
    const duration = selected.duration * 1000
    const tick = (time: number) => {
      if (start === null) start = time
      const next = Math.min((time - start) / duration, 1)
      setProgress(next)
      if (next < 1) animationRef.current = requestAnimationFrame(tick)
      else setPlaying(false)
    }
    animationRef.current = requestAnimationFrame(tick)
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
    }
  }, [playing, selected])

  const updateScene = (field: keyof Scene, value: string | number) => {
    setScenes((items) => items.map((item) => item.id === selectedId ? { ...item, [field]: value } : item))
  }

  const addScene = () => {
    const next: Scene = {
      id: Math.max(...scenes.map((scene) => scene.id)) + 1,
      title: `Scene ${scenes.length + 1}`,
      text: 'Describe what happens in this scene.',
      style: 'stickman',
      duration: 5,
      color: '#75c6be',
    }
    setScenes((items) => [...items, next])
    setSelectedId(next.id)
  }

  const previewVoice = () => {
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(selected.text)
    utterance.lang = language
    utterance.rate = speed
    utterance.pitch = pitch
    const voice = window.speechSynthesis.getVoices().find((item) => item.lang === language)
    if (voice) utterance.voice = voice
    window.speechSynthesis.speak(utterance)
  }

  const exportVideo = async () => {
    const canvas = canvasRef.current
    if (!canvas || !canvas.captureStream || typeof MediaRecorder === 'undefined') {
      alert('Video export is not supported in this browser.')
      return
    }
    setExporting(true)
    setProgress(0)
    const stream = canvas.captureStream(30)
    const recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp9' })
    const chunks: Blob[] = []
    recorder.ondataavailable = (event) => event.data.size && chunks.push(event.data)
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = `${selected.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.webm`
      link.click()
      URL.revokeObjectURL(link.href)
      setExporting(false)
    }
    recorder.start()
    const start = performance.now()
    const duration = selected.duration * 1000
    const render = (time: number) => {
      const next = Math.min((time - start) / duration, 1)
      setProgress(next)
      drawScene(canvas, selected, next)
      if (next < 1) requestAnimationFrame(render)
      else recorder.stop()
    }
    requestAnimationFrame(render)
  }

  const exportCaptions = () => {
    const vtt = ['WEBVTT', '', `00:00.000 --> 00:${String(selected.duration).padStart(2, '0')}.000`, selected.text].join('\n')
    const url = URL.createObjectURL(new Blob([vtt], { type: 'text/vtt' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'captions.vtt'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="app">
      <aside className="rail">
        <div className="logo">M</div>
        <nav>
          <button className="nav active" title="Canvas"><Icon name="grid" /></button>
          <button className="nav" title="Text"><Icon name="text" /></button>
          <button className="nav" title="Images"><Icon name="image" /></button>
          <button className="nav" title="Audio"><Icon name="audio" /></button>
          <button className="nav" title="Export"><Icon name="video" /></button>
        </nav>
        <button className="avatar" title="Profile">A</button>
      </aside>

      <main>
        <header className="topbar">
          <div className="project-name">
            <span className="status-dot" />
            <strong>Untitled Story</strong>
            <span className="saved">Saved</span>
          </div>
          <div className="top-actions">
            <button className="icon-button" title="Undo">↶</button>
            <button className="icon-button" title="Redo">↷</button>
            <button className="export-button" onClick={exportVideo} disabled={exporting}>
              <Icon name="export" /> {exporting ? 'Exporting...' : 'Export'}
            </button>
          </div>
        </header>

        <section className="workspace">
          <aside className="inspector">
            <div className="panel-heading">
              <span>Scene</span>
              <button onClick={addScene}>+ Add</button>
            </div>
            <div className="scene-list">
              {scenes.map((scene, index) => (
                <button
                  key={scene.id}
                  className={`scene-card ${scene.id === selectedId ? 'selected' : ''}`}
                  onClick={() => { setSelectedId(scene.id); setProgress(0) }}
                >
                  <span className="scene-number">{index + 1}</span>
                  <div className={`thumb ${scene.style}`}><span /></div>
                  <div className="scene-meta">
                    <strong>{scene.title}</strong>
                    <span>{scene.duration}s</span>
                  </div>
                </button>
              ))}
            </div>
          </aside>

          <div className="stage-column">
            <div className="canvas-wrap">
              <canvas ref={canvasRef} width={960} height={540} />
              {subtitles && (
                <div className="subtitle">{selected.text}</div>
              )}
              <button className="canvas-upload" title="Upload image"><Icon name="upload" /></button>
            </div>
            <div className="transport">
              <button className="transport-button" onClick={() => setProgress(0)}><Icon name="rewind" /></button>
              <button className="play-button" onClick={() => { setProgress(0); setPlaying((value) => !value) }}>
                {playing ? 'Ⅱ' : <Icon name="play" />}
              </button>
              <span className="time">00:{String(Math.floor(selected.duration * progress)).padStart(2, '0')} / 00:{String(selected.duration).padStart(2, '0')}</span>
              <input
                className="timeline"
                type="range"
                min="0"
                max="1"
                step="0.001"
                value={progress}
                onChange={(event) => setProgress(Number(event.target.value))}
              />
              <button className="zoom">54%</button>
            </div>
          </div>

          <aside className="properties">
            <div className="tabs"><button className="active">Scene</button><button>Style</button></div>
            <div className="property-body">
              <label>
                <span>Scene title</span>
                <input value={selected.title} onChange={(event) => updateScene('title', event.target.value)} />
              </label>
              <label>
                <span>Voice-over script</span>
                <textarea
                  value={selected.text}
                  onChange={(event) => updateScene('text', event.target.value)}
                  rows={5}
                />
              </label>

              <div className="field-row">
                <label className="compact">
                  <span>Language</span>
                  <select value={language} onChange={(event) => setLanguage(event.target.value)}>
                    {languages.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}
                  </select>
                </label>
                <label className="compact">
                  <span>Duration</span>
                  <input type="number" min="1" max="60" value={selected.duration} onChange={(event) => updateScene('duration', Number(event.target.value))} />
                </label>
              </div>

              <div className="style-grid">
                <button className={selected.style === 'stickman' ? 'active' : ''} onClick={() => updateScene('style', 'stickman')}>
                  <span className="style-preview stick">●<br />┃<br />╱ ╲</span>
                  Stickman
                </button>
                <button className={selected.style === 'clay' ? 'active' : ''} onClick={() => updateScene('style', 'clay')}>
                  <span className="style-preview clay">●<br />┃<br />╱ ╲</span>
                  Clay
                </button>
              </div>

              <label className="toggle-row">
                <span>Show subtitles</span>
                <input type="checkbox" checked={subtitles} onChange={(event) => setSubtitles(event.target.checked)} />
              </label>

              <div className="range-field">
                <div><span>Speed</span><b>{speed.toFixed(1)}x</b></div>
                <input type="range" min="0.5" max="2" step="0.1" value={speed} onChange={(event) => setSpeed(Number(event.target.value))} />
              </div>
              <div className="range-field">
                <div><span>Pitch</span><b>{pitch.toFixed(1)}</b></div>
                <input type="range" min="0.5" max="2" step="0.1" value={pitch} onChange={(event) => setPitch(Number(event.target.value))} />
              </div>

              <button className="preview-voice" onClick={previewVoice}><Icon name="audio" /> Preview voice</button>
              <button className="caption-button" onClick={exportCaptions}>Download .VTT captions</button>
            </div>
          </aside>
        </section>
      </main>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
