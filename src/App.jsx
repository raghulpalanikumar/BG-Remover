import './App.css'
import { useRef, useState } from 'react'
import { saveAs } from 'file-saver'

function bytesToSize(bytes) {
  if (!bytes) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export default function App() {
  const [fileName, setFileName] = useState(null)
  const [fileSize, setFileSize] = useState(null)
  const [imageURL, setImageURL] = useState(null)
  const [originalFile, setOriginalFile] = useState(null)
  const [processing, setProcessing] = useState(false)
  const [progressMsg, setProgressMsg] = useState('')
  const [message, setMessage] = useState('')

  const imageRef = useRef(null)
  const canvasRef = useRef(null)
  const outputRef = useRef(null)

  const handleFile = (file) => {
    if (!file) return
    setOriginalFile(file)
    const url = URL.createObjectURL(file)
    setImageURL(url)
    setFileName(file.name)
    setFileSize(bytesToSize(file.size))
    setMessage('Image loaded — ready to preview')
    if (outputRef.current) {
      const ctx = outputRef.current.getContext('2d')
      ctx.clearRect(0, 0, outputRef.current.width, outputRef.current.height)
    }
  }

  const onFileChange = (e) => {
    const f = e.target.files?.[0]
    handleFile(f)
  }

  const onDrop = (e) => {
    e.preventDefault()
    const f = e.dataTransfer.files?.[0]
    handleFile(f)
  }

  const onDragOver = (e) => e.preventDefault()

  const drawImageToCanvas = (img, canvas) => {
    if (!img || !canvas) return
    const ctx = canvas.getContext('2d')
    const maxDim = 1200
    const aspect = img.width / img.height
    let w = img.width
    let h = img.height
    if (Math.max(w, h) > maxDim) {
      if (w > h) {
        w = maxDim
        h = Math.round(maxDim / aspect)
      } else {
        h = maxDim
        w = Math.round(maxDim * aspect)
      }
    }
    canvas.width = w
    canvas.height = h
    ctx.clearRect(0, 0, w, h)
    ctx.drawImage(img, 0, 0, w, h)
  }

  const removeBackground = async () => {
    if (!originalFile) {
      setMessage('No image loaded — upload one first')
      return
    }
    setProcessing(true)
    setMessage('Processing via remove.bg API...')
    setProgressMsg('Uploading and removing background...')

    try {
      const formData = new FormData()
      formData.append('image_file', originalFile)
      formData.append('size', 'auto')

      const apiKey = import.meta.env.VITE_REMOVEBG_API_KEY
      if (!apiKey) {
        throw new Error('Missing VITE_REMOVEBG_API_KEY in .env')
      }

      const response = await fetch('https://api.remove.bg/v1.0/removebg', {
        method: 'POST',
        headers: {
          'X-Api-Key': apiKey,
        },
        body: formData,
      })

      if (!response.ok) {
        const text = await response.text()
        throw new Error(`remove.bg error (${response.status}): ${text}`)
      }

      const blob = await response.blob()
      const resultUrl = URL.createObjectURL(blob)

      // Draw result onto output canvas
      const img = new Image()
      img.onload = () => {
        const out = outputRef.current
        if (!out) return
        out.width = img.width
        out.height = img.height
        const ctx = out.getContext('2d')
        ctx.clearRect(0, 0, out.width, out.height)
        ctx.drawImage(img, 0, 0)
        setProcessing(false)
        setMessage('Done — download your PNG (transparent background)')
        setProgressMsg('')
      }
      img.onerror = () => {
        setProcessing(false)
        setMessage('Failed to render result image')
        setProgressMsg('')
      }
      img.src = resultUrl
    } catch (err) {
      console.error(err)
      setProcessing(false)
      setMessage('Background removal failed — see console for details')
      setProgressMsg('')
    }
  }

  const downloadResult = () => {
    if (!outputRef.current) {
      setMessage('No processed result to download')
      return
    }
    outputRef.current.toBlob((blob) => {
      if (blob) saveAs(blob, (fileName || 'result').replace(/\.[^/.]+$/, '') + '-no-bg.png')
      setMessage('Download started')
    })
  }

  const clearAll = () => {
    setImageURL(null)
    setOriginalFile(null)
    setFileName(null)
    setFileSize(null)
    setMessage('')
    setProcessing(false)
    setProgressMsg('')
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d')
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
    }
    if (outputRef.current) {
      const ctx2 = outputRef.current.getContext('2d')
      ctx2.clearRect(0, 0, outputRef.current.width, outputRef.current.height)
    }
  }

  const [showApp, setShowApp] = useState(false)

  return (
    <div className="app-container">
      <div className="gradient-bg" />
      
      {!showApp ? (
        <div className="home-page">
          <header className="home-header">
            <div className="header-content">
              <div className="logo-section">
                <svg className="main-logo" viewBox="0 0 100 100" aria-hidden="true">
                  <defs>
                    <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#00d4ff" />
                      <stop offset="100%" stopColor="#7c3aed" />
                    </linearGradient>
                  </defs>
                  <circle cx="50" cy="50" r="48" fill="url(#logoGrad)" opacity="0.2" />
                  <circle cx="50" cy="50" r="40" fill="none" stroke="url(#logoGrad)" strokeWidth="2" />
                  <path d="M 35 50 L 50 35 L 65 50 M 50 35 L 50 65" stroke="url(#logoGrad)" strokeWidth="3" fill="none" strokeLinecap="round" />
                </svg>
                <div>
                  <h1>Remove.BG</h1>
                  <p className="subtitle">Professional background removal</p>
                </div>
              </div>
            </div>
          </header>

          <main className="home-main">
            <section className="hero-landing">
              <div className="hero-content">
                <h2>Transform Your Images Instantly</h2>
                <p className="hero-desc">Remove backgrounds from photos in seconds with AI-powered precision. No watermarks, no hassle.</p>
                <button className="btn btn-hero" onClick={() => setShowApp(true)}>
                  ✨ Start Removing Backgrounds
                </button>
              </div>
              <div className="hero-visual">
                <div className="demo-box before-demo">
                  <svg viewBox="0 0 200 200" className="demo-icon">
                    <rect x="20" y="20" width="160" height="160" fill="none" stroke="currentColor" strokeWidth="2" rx="8" />
                    <circle cx="80" cy="80" r="25" fill="currentColor" opacity="0.6" />
                    <path d="M 140 120 L 160 100 L 180 120" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                  <p>Before</p>
                </div>
                <div className="arrow-icon">→</div>
                <div className="demo-box after-demo">
                  <svg viewBox="0 0 200 200" className="demo-icon">
                    <defs>
                      <pattern id="checkerboard" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                        <rect x="0" y="0" width="10" height="10" fill="rgba(0,212,255,0.1)" />
                        <rect x="10" y="10" width="10" height="10" fill="rgba(0,212,255,0.1)" />
                      </pattern>
                    </defs>
                    <rect x="20" y="20" width="160" height="160" fill="url(#checkerboard)" stroke="currentColor" strokeWidth="2" rx="8" />
                    <circle cx="80" cy="80" r="25" fill="currentColor" opacity="0.9" />
                  </svg>
                  <p>After</p>
                </div>
              </div>
            </section>

            <section className="features-landing">
              <h3>Why Choose Remove.BG?</h3>
              <div className="features-grid">
                <div className="feature-card">
                  <div className="feature-icon">⚡</div>
                  <h4>Lightning Fast</h4>
                  <p>Process images in seconds with our advanced AI algorithms</p>
                </div>
                <div className="feature-card">
                  <div className="feature-icon">🎯</div>
                  <h4>Pixel Perfect</h4>
                  <p>Preserve fine details and edges with precision removal</p>
                </div>
                <div className="feature-card">
                  <div className="feature-icon">🔒</div>
                  <h4>Secure & Private</h4>
                  <p>Your images are processed securely and never stored</p>
                </div>
                <div className="feature-card">
                  <div className="feature-icon">📥</div>
                  <h4>Easy Download</h4>
                  <p>Get transparent PNGs ready to use immediately</p>
                </div>
              </div>
            </section>

            <footer className="home-footer">
              <p>© {new Date().getFullYear()} Remove.BG • Your trusted background removal tool</p>
            </footer>
          </main>
        </div>
      ) : (
        <>
          <header className="app-header">
            <div className="header-content">
              <div className="logo-section" style={{ cursor: 'pointer' }} onClick={() => setShowApp(false)}>
                <svg className="main-logo" viewBox="0 0 100 100" aria-hidden="true">
                  <defs>
                    <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#00d4ff" />
                      <stop offset="100%" stopColor="#7c3aed" />
                    </linearGradient>
                  </defs>
                  <circle cx="50" cy="50" r="48" fill="url(#logoGrad)" opacity="0.2" />
                  <circle cx="50" cy="50" r="40" fill="none" stroke="url(#logoGrad)" strokeWidth="2" />
                  <path d="M 35 50 L 50 35 L 65 50 M 50 35 L 50 65" stroke="url(#logoGrad)" strokeWidth="3" fill="none" strokeLinecap="round" />
                </svg>
                <div>
                  <h1>Remove.BG</h1>
                  <p className="subtitle">Professional background removal</p>
                </div>
              </div>
            </div>
          </header>

          <main className="main-container">
        <div className="hero-section">
          <h2>Transform your images instantly</h2>
          <p>Upload any photo and get a transparent PNG in seconds</p>
        </div>

        <div className="workspace">
          <div className="upload-panel">
            <div 
              className="dropzone-area"
              onDrop={onDrop}
              onDragOver={onDragOver}
            >
              <input 
                id="file" 
                type="file" 
                accept="image/*" 
                onChange={onFileChange} 
                aria-label="Upload image file"
                style={{ display: 'none' }} 
              />
              <div className="dropzone-content">
                <svg className="upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                <h3>Drop your image here</h3>
                <p>or click to browse</p>
                <span className="format-hint">PNG, JPG, WebP — up to 12 MB</span>
              </div>
              <label htmlFor="file" className="file-input-label" />
            </div>

            {fileName && (
              <div className="file-details">
                <div className="detail-item">
                  <span className="label">File:</span>
                  <span className="value">{fileName}</span>
                </div>
                <div className="detail-item">
                  <span className="label">Size:</span>
                  <span className="value">{fileSize}</span>
                </div>
              </div>
            )}

            <div className="controls-bar">
              <button 
                className="btn btn-secondary"
                onClick={() => document.getElementById('file').click()}
              >
                📁 Choose File
              </button>
              <button 
                className="btn btn-primary"
                onClick={removeBackground}
                disabled={!imageURL || processing}
              >
                {processing ? (
                  <>
                    <span className="spinner-mini" /> Processing...
                  </>
                ) : (
                  <>✨ Remove BG</>
                )}
              </button>
              <button 
                className="btn btn-success"
                onClick={downloadResult}
                disabled={!imageURL}
              >
                ⬇️ Download
              </button>
              <button 
                className="btn btn-danger"
                onClick={clearAll}
              >
                🔄 Reset
              </button>
            </div>

            {progressMsg && (
              <div className="progress-message" role="status" aria-live="polite">
                {progressMsg}
              </div>
            )}

            {canvasRef.current && (
              <div className="canvas-display">
                <canvas ref={canvasRef} />
              </div>
            )}
          </div>

          <div className="preview-panel">
            <div className="preview-section">
              <h3 className="preview-title">Results</h3>
              {message && (
                <div className="status-message" role="status" aria-live="polite">
                  {message}
                </div>
              )}
              
              <div className="comparison-view">
                <div className="comparison-item">
                  <span className="comparison-label">Before</span>
                  <div className="preview-container origin">
                    {imageURL ? (
                      <img
                        ref={imageRef}
                        alt="Original image"
                        src={imageURL}
                        onLoad={(e) => drawImageToCanvas(e.target, canvasRef.current)}
                      />
                    ) : (
                      <div className="empty-state">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <rect x="3" y="3" width="18" height="18" rx="2" />
                          <circle cx="8.5" cy="8.5" r="1.5" />
                          <path d="M21 15l-5-5L5 21" />
                        </svg>
                        <p>No image yet</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="comparison-item">
                  <span className="comparison-label">After</span>
                  <div className="preview-container result">
                    <canvas ref={outputRef} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <footer className="app-footer">
          <div className="footer-content">
            <p className="api-note">Powered by remove.bg • Your images are processed securely</p>
            <div className="footer-meta">
              <span>© {new Date().getFullYear()} Remove.BG</span>
            </div>
          </div>
        </footer>
      </main>
        </>
      )}
    </div>
  )
}


