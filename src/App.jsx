import { useEffect, useRef, useState } from 'react'
import CodeBox from './components/CodeBox'
import { toPng } from 'html-to-image'

const EXPORT_PIXEL_RATIO = 2
function buildExportFileName(name) {
  const sanitized = name.trim().replace(/[<>:"/\\|?*\u0000-\u001F]/g, '').replace(/\.+$/, '')
  if (!sanitized) return null
  return sanitized.toLowerCase().endsWith('.png') ? sanitized : `${sanitized}.png`
}

const DEFAULT_STYLES = {
  dots: true,
  borderEnabled: true,
  lineNumbers: true,
  backgroundColor: '#1f1f1f',
  backgroundColorAlpha: '100',
  borderWidth: '1',
  borderColor: '#363636',
  borderColorAlpha: '100',
  customWidth: '0',
  customHeight: '0',
  fontSize: '32',
  theme: 'dark-plus',
}

const THEME_OPTIONS = [
  { value: 'dark-plus', label: 'Dark+' },
  { value: 'github-dark', label: 'GitHub Dark' },
  { value: 'github-light', label: 'GitHub Light' },
  { value: 'monokai', label: 'Monokai' },
  { value: 'nord', label: 'Nord' },
  { value: 'one-dark-pro', label: 'One Dark Pro' },
  { value: 'dracula', label: 'Dracula' },
  { value: 'material-theme-darker', label: 'Material Dark' },
  { value: 'min-dark', label: 'Min Dark' },
  { value: 'slack-dark', label: 'Slack Dark' },
  { value: 'tokyo-night', label: 'Tokyo Night' },
]

function App() {

  const [headerInput, setHeaderInput] = useState('')
  const [codeInput, setCodeInput] = useState('')
  const [languageInput, setLanguageInput] = useState('css')
  const [dotsInput, setDotsInput] = useState(DEFAULT_STYLES.dots)
  const [borderEnabledInput, setBorderEnabledInput] = useState(DEFAULT_STYLES.borderEnabled)
  const [lineNumbersInput, setLineNumbersInput] = useState(DEFAULT_STYLES.lineNumbers)
  const [backgroundColorInput, setBackgroundColorInput] = useState(DEFAULT_STYLES.backgroundColor)
  const [backgroundColorAlphaInput, setBackgroundColorAlphaInput] = useState(DEFAULT_STYLES.backgroundColorAlpha)
  const [borderWidthInput, setBorderWidthInput] = useState(DEFAULT_STYLES.borderWidth)
  const [borderColorInput, setBorderColorInput] = useState(DEFAULT_STYLES.borderColor)
  const [borderColorAlphaInput, setBorderColorAlphaInput] = useState(DEFAULT_STYLES.borderColorAlpha)
  const [customWidthInput, setCustomWidthInput] = useState(DEFAULT_STYLES.customWidth)
  const [displayBoxWidth, setDisplayBoxWidth] = useState(0)
  const [customHeightInput, setCustomHeightInput] = useState(DEFAULT_STYLES.customHeight)
  const [displayBoxHeight, setDisplayBoxHeight] = useState(0)
  const [fontSizeInput, setFontSizeInput] = useState(DEFAULT_STYLES.fontSize)
  const [themeInput, setThemeInput] = useState(DEFAULT_STYLES.theme)
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [options, setOptions] = useState({})
  const [exportSize, setExportSize] = useState({ width: 0, height: 0 })
  const [exportFileName, setExportFileName] = useState('')
  const codeBoxRef = useRef(null)

  const headerInputHandler = (e) => { setHeaderInput(e.target.value) }
  const languageInputHandler = (e) => { setLanguageInput(e.target.value) }
  const dotsInputHandler = () => { setDotsInput(prev => !prev) }
  const borderEnabledInputHandler = () => { setBorderEnabledInput(prev => !prev) }
  const lineNumbersInputHandler = () => { setLineNumbersInput(prev => !prev) }
  const backgroundColorInputHandler = (e) => { setBackgroundColorInput(e.target.value) }
  const backgroundColorAlphaInputHandler = (e) => { setBackgroundColorAlphaInput(e.target.value) }
  const borderWidthInputHandler = (e) => { setBorderWidthInput(e.target.value) }
  const borderColorInputHandler = (e) => { setBorderColorInput(e.target.value) }
  const borderColorAlphaInputHandler = (e) => { setBorderColorAlphaInput(e.target.value) }
  const customWidthInputHandler = (e) => {
    const value = e.target.value
    setCustomWidthInput(value)
    setDisplayBoxWidth(Number(value))
  }
  const customHeightInputHandler = (e) => {
    const value = e.target.value
    setCustomHeightInput(value)
    setDisplayBoxHeight(Number(value))
  }
  const fontSizeInputHandler = (e) => { setFontSizeInput(e.target.value) }
  const themeInputHandler = (e) => { setThemeInput(e.target.value) }

  const codeInputHandler = (e) => {
    setCodeInput(e.target.value)
  }

  function handleResetStyles() {
    setDotsInput(DEFAULT_STYLES.dots)
    setBorderEnabledInput(DEFAULT_STYLES.borderEnabled)
    setLineNumbersInput(DEFAULT_STYLES.lineNumbers)
    setBackgroundColorInput(DEFAULT_STYLES.backgroundColor)
    setBackgroundColorAlphaInput(DEFAULT_STYLES.backgroundColorAlpha)
    setBorderWidthInput(DEFAULT_STYLES.borderWidth)
    setBorderColorInput(DEFAULT_STYLES.borderColor)
    setBorderColorAlphaInput(DEFAULT_STYLES.borderColorAlpha)
    setCustomWidthInput(DEFAULT_STYLES.customWidth)
    setDisplayBoxWidth(0)
    setCustomHeightInput(DEFAULT_STYLES.customHeight)
    setDisplayBoxHeight(0)
    setFontSizeInput(DEFAULT_STYLES.fontSize)
    setThemeInput(DEFAULT_STYLES.theme)
  }

  useEffect(() => {
    setOptions({
      header: headerInput,
      code: codeInput,
      language: languageInput,
      dots: dotsInput,
      lineNumbers: lineNumbersInput,
      backgroundColor: backgroundColorInput,
      backgroundColorAlpha: Number(backgroundColorAlphaInput) / 100,
      borderWidth: borderEnabledInput ? (Number(borderWidthInput) || 0) : 0,
      borderColor: borderColorInput,
      borderColorAlpha: Number(borderColorAlphaInput) / 100,
      customWidth: Number(customWidthInput) || 0,
      customHeight: Number(customHeightInput) || 0,
      fontSize: Number(fontSizeInput) || 16,
      theme: themeInput,
    })
  }, [headerInput, codeInput, languageInput, dotsInput, borderEnabledInput, lineNumbersInput, backgroundColorInput, backgroundColorAlphaInput, borderWidthInput, borderColorInput, borderColorAlphaInput, customWidthInput, customHeightInput, fontSizeInput, themeInput])

  useEffect(() => {
    const node = codeBoxRef.current
    if (!node) return

    const updateSizes = () => {
      const width = Math.round(node.offsetWidth)
      const height = Math.round(node.offsetHeight)
      setDisplayBoxWidth(width)
      setDisplayBoxHeight(height)
      setExportSize({
        width: Math.round(width * EXPORT_PIXEL_RATIO),
        height: Math.round(height * EXPORT_PIXEL_RATIO),
      })
    }

    updateSizes()

    const observer = new ResizeObserver(updateSizes)
    observer.observe(node)

    return () => observer.disconnect()
  }, [options])

  async function handleDownload() {
    const node = codeBoxRef.current
    if (!node) return

    if (options.code) {
      await new Promise((resolve) => {
        const timeout = setTimeout(resolve, 3000)
        const waitForHighlight = () => {
          if (node.querySelector(".shiki")) {
            clearTimeout(timeout)
            resolve()
            return
          }
          requestAnimationFrame(waitForHighlight)
        }
        waitForHighlight()
      })
    }

    await document.fonts.ready

    const fileName = buildExportFileName(exportFileName)
    if (!fileName) return

    toPng(node, {
      pixelRatio: EXPORT_PIXEL_RATIO,
      cacheBust: true,
    })
      .then(dataUrl => {
        const link = document.createElement('a')
        link.href = dataUrl
        link.download = fileName
        link.click()
      })
      .catch(err => console.error('oops, something went wrong!', err))
  }

  const exportSizeLabel = exportSize.width && exportSize.height
    ? `${exportSize.width} × ${exportSize.height}px`
    : '— × — px'
  const canExport = Boolean(buildExportFileName(exportFileName))

  const boxWidthSliderMax = Math.max(2500, displayBoxWidth)
  const boxHeightSliderMax = Math.max(2500, displayBoxHeight)

  return <div>
    <main>
      <div className="app-layout">
        <div className="panel panel-left">
          <h1>Neat Code</h1>

          <div className="editor">
            <div className="header-row">
              <div className="input-clear-field input-clear-field--grow">
                <input value={headerInput} onChange={headerInputHandler} type="text" placeholder='Header (optional)'/>
                {headerInput && (
                  <button type="button" className="input-clear-btn" onClick={() => setHeaderInput('')} aria-label="Clear header">
                    ×
                  </button>
                )}
              </div>
              <select value={languageInput} onChange={languageInputHandler} name="language-select" id="language-select" aria-label="Language">
                <option value="html">HTML</option>
                <option value="css">CSS</option>
                <option value="javascript">JavaScript</option>
                <option value="react">React</option>
              </select>
            </div>
            <div className="input-clear-field">
              <textarea value={codeInput} onChange={codeInputHandler} name="code" id="code-input" placeholder='Enter Code'></textarea>
              {codeInput && (
                <button type="button" className="input-clear-btn input-clear-btn--textarea" onClick={() => setCodeInput('')} aria-label="Clear code">
                  ×
                </button>
              )}
            </div>
          </div>

          <div className="controls">
            <div className="controls-header">
              <h2 className="controls-main-title">Settings</h2>
              <button type="button" className="controls-reset-button" onClick={handleResetStyles} aria-label="Reset styles">
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                  <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M3 7v6h6M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
                </svg>
                Reset
              </button>
            </div>

            <div className="controls-quick-grid">
              <div className="control-column">
                <span className="control-label">Dots</span>
                <label className={`toggle-switch${dotsInput ? ' toggle-switch--on' : ''}`}>
                  <input checked={dotsInput} onChange={dotsInputHandler} type="checkbox" aria-label="Toggle dots" />
                  <span className="toggle-switch-option">Off</span>
                  <span className="toggle-switch-option">On</span>
                </label>
              </div>
              <div className="control-column">
                <label className="control-label" htmlFor="font-size-input">
                  All Size
                  <span className="control-label-value">{fontSizeInput}</span>
                </label>
                <input className="control-range" value={fontSizeInput} onChange={fontSizeInputHandler} type="range" min="8" max="64" id="font-size-input" aria-valuemin={8} aria-valuemax={64} aria-valuenow={Number(fontSizeInput)} />
              </div>
              <div className="control-column">
                <span className="control-label">Border</span>
                <label className={`toggle-switch${borderEnabledInput ? ' toggle-switch--on' : ''}`}>
                  <input checked={borderEnabledInput} onChange={borderEnabledInputHandler} type="checkbox" aria-label="Toggle border" />
                  <span className="toggle-switch-option">Off</span>
                  <span className="toggle-switch-option">On</span>
                </label>
              </div>
              <div className="control-column">
                <label className="control-label" htmlFor="custom-width-input">
                  Box Width
                  <span className="control-label-value">{displayBoxWidth}</span>
                </label>
                <input className="control-range" value={displayBoxWidth} onChange={customWidthInputHandler} type="range" min="0" max={boxWidthSliderMax} id="custom-width-input" aria-valuemin={0} aria-valuemax={boxWidthSliderMax} aria-valuenow={displayBoxWidth} />
              </div>
              <div className="control-column">
                <span className="control-label">Line Numbers</span>
                <label className={`toggle-switch${lineNumbersInput ? ' toggle-switch--on' : ''}`}>
                  <input checked={lineNumbersInput} onChange={lineNumbersInputHandler} type="checkbox" aria-label="Toggle line numbers" />
                  <span className="toggle-switch-option">Off</span>
                  <span className="toggle-switch-option">On</span>
                </label>
              </div>
              <div className="control-column">
                <label className="control-label" htmlFor="custom-height-input">
                  Box Height
                  <span className="control-label-value">{displayBoxHeight}</span>
                </label>
                <input className="control-range" value={displayBoxHeight} onChange={customHeightInputHandler} type="range" min="0" max={boxHeightSliderMax} id="custom-height-input" aria-valuemin={0} aria-valuemax={boxHeightSliderMax} aria-valuenow={displayBoxHeight} />
              </div>
            </div>

            <section className="controls-advanced-section">
              <button
                type="button"
                className="controls-advanced-toggle"
                onClick={() => setAdvancedOpen((open) => !open)}
                aria-expanded={advancedOpen}
              >
                <span className="controls-advanced-toggle-label">
                  <svg className="controls-title-icon" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                    <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
                    <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                  </svg>
                  Advanced Options
                </span>
                <svg className={`controls-chevron${advancedOpen ? ' controls-chevron--open' : ''}`} viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                  <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
                </svg>
              </button>

              {advancedOpen && (
                <div className="controls-advanced">
                  <div className="controls-quick-grid">
                  <div className="control-column">
                    <label className="control-label" htmlFor="background-color-input">Box Color</label>
                    <input value={backgroundColorInput} onChange={backgroundColorInputHandler} type="color" className="color-swatch" id="background-color-input" />
                  </div>
                  <div className="control-column">
                    <label className="control-label" htmlFor="background-color-alpha-input">
                      Box Opacity
                      <span className="control-label-value">{backgroundColorAlphaInput}%</span>
                    </label>
                    <input className="control-range" value={backgroundColorAlphaInput} onChange={backgroundColorAlphaInputHandler} type="range" min="0" max="100" id="background-color-alpha-input" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Number(backgroundColorAlphaInput)} />
                  </div>
                  <div className="control-column">
                    <label className="control-label" htmlFor="border-color-input">Border Color</label>
                    <input value={borderColorInput} onChange={borderColorInputHandler} type="color" className="color-swatch" id="border-color-input" />
                  </div>
                  <div className="control-column">
                    <label className="control-label" htmlFor="border-width-input">
                      Border Width
                      <span className="control-label-value">{borderWidthInput}</span>
                    </label>
                    <input className="control-range" value={borderWidthInput} onChange={borderWidthInputHandler} type="range" min="0" max="15" id="border-width-input" aria-valuemin={0} aria-valuemax={15} aria-valuenow={Number(borderWidthInput)} />
                  </div>
                  <div className="control-column">
                    <label className="control-label" htmlFor="theme-select">Theme</label>
                    <select className="control-select" value={themeInput} onChange={themeInputHandler} id="theme-select" aria-label="Syntax theme">
                      {THEME_OPTIONS.map(({ value, label }) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="control-column">
                    <label className="control-label" htmlFor="border-color-alpha-input">
                      Border Opacity
                      <span className="control-label-value">{borderColorAlphaInput}%</span>
                    </label>
                    <input className="control-range" value={borderColorAlphaInput} onChange={borderColorAlphaInputHandler} type="range" min="0" max="100" id="border-color-alpha-input" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Number(borderColorAlphaInput)} />
                  </div>
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>

        <div className="panel panel-right">
          <div className="preview">
            <div className="preview-header">
              <h2 className="preview-header-title">Preview</h2>
              <span className="preview-export-size">{exportSizeLabel}</span>
              <div className="preview-header-actions">
                <input
                  className="preview-export-filename"
                  type="text"
                  value={exportFileName}
                  onChange={(e) => setExportFileName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleDownload()
                    }
                  }}
                  placeholder="File name"
                  id="export-filename-input"
                  aria-label="Export file name"
                  required
                />
                <button
                  type="button"
                  onClick={handleDownload}
                  className="cta export-button"
                  id="download-button"
                  disabled={!canExport}
                >
                  Export PNG
                </button>
              </div>
            </div>
            <CodeBox ref={codeBoxRef} options={options} />
          </div>
        </div>
      </div>
    </main>
  </div>

}

export default App
