import assert from 'node:assert/strict'
import {
    copyFileSync,
    mkdirSync,
    mkdtempSync,
    readFileSync,
    rmSync,
    writeFileSync,
} from 'node:fs'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { install } from '../install.mjs'

test('production installs allow both supported Material Symbols majors', (t) => {
    const repository = fileURLToPath(new URL('../../../', import.meta.url))
    const scratch = join(repository, '.amp/in/orb-backup')
    mkdirSync(scratch, { recursive: true })
    const root = mkdtempSync(join(scratch, 'theme-preview-install-test-'))
    t.after(() => rmSync(root, { recursive: true, force: true }))

    for (const path of [
        'composer.json',
        'composer.lock',
        'app/Providers/Filament/AdminPanelProvider.php',
        'resources/css/filament/admin/theme.css',
        'vite.config.js',
    ]) {
        mkdirSync(dirname(join(root, path)), { recursive: true })
        copyFileSync(join(repository, path), join(root, path))
    }

    let updated = false
    install(root, {
        production: true,
        run(cwd, command, args) {
            assert.equal(command, 'composer')
            assert.ok(args.includes('--no-dev'))
            if (args[0] !== 'update') return

            const composer = JSON.parse(
                readFileSync(join(cwd, 'composer.json'), 'utf8'),
            )
            assert.equal(
                composer.require['kienso/blade-google-material-symbols'],
                '^1.0 || ^2.0',
            )
            assert.ok(args.includes('kienso/blade-google-material-symbols'))
            for (const theme of ['compact', 'sharp', 'soft', 'noir']) {
                const css = join(
                    cwd,
                    `vendor/filament/${theme}-theme/resources/css/theme.css`,
                )
                mkdirSync(dirname(css), { recursive: true })
                writeFileSync(css, '')
            }
            updated = true
        },
    })
    assert.ok(updated)
})
