// Prints cv/cv.html to public/Waseem-Nasir-CV.pdf with the Chrome or Edge on this
// computer. Run it with `npm run cv` after changing the CV.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const browsers = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
]
const browser = browsers.find((b) => existsSync(b))
if (!browser) throw new Error('Printing the CV needs Chrome or Edge.')

// A profile of its own, so a browser that is already open is left alone.
const profile = mkdtempSync(join(tmpdir(), 'cv-'))
const pdf = resolve('public/Waseem-Nasir-CV.pdf')
try {
  execFileSync(browser, [
    '--headless=new',
    `--user-data-dir=${profile}`,
    '--no-pdf-header-footer',
    `--print-to-pdf=${pdf}`,
    pathToFileURL(resolve('cv/cv.html')).href,
  ], { stdio: 'ignore' })
} finally {
  rmSync(profile, { recursive: true, force: true })
}
console.log(`Wrote ${pdf}`)
