import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const toolbar = readFileSync(
    new URL(
        '../templates/resources/views/live-demo/toolbar.blade.php',
        import.meta.url,
    ),
    'utf8',
)

const styles = readFileSync(
    new URL(
        '../templates/resources/css/live-demo-toolbar.css',
        import.meta.url,
    ),
    'utf8',
)

test('wraps the compact toggle in an Alpine scope so its placeholder is hidden', () => {
    assert.match(
        toolbar,
        /<div x-data="\{\}"[^>]*class="live-demo-density__toggle"[^>]*>\s*<x-filament::toggle[^>]*data-live-demo-compact/,
    )
})

test('keeps the Alpine toggle wrapper out of the density flex layout', () => {
    assert.match(
        styles,
        /\.live-demo-density__toggle\s*\{\s*display:\s*contents;\s*\}/,
    )
})
