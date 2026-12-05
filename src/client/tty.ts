/** Lazy-loaded tty1 drop-in terminal with vim trap (:q!), command history, and mobile quick chips. */
import { createSecretDialog, readSecretCopy, SECRETS, type SecretCtx } from './secret-ui'

const CH_IDS = ['hero', 'education', 'learning', 'life', 'albums', 'films', 'books', 'projects', 'future', 'contact']
const CHIPS = ['help', 'ls', 'neofetch', 'vim', ':q!', 'pong', 'breach', 'service'] as const

export function openTtyModal(ctx: SecretCtx): void {
  const copy = readSecretCopy()
  const timers: number[] = []
  const later = (ms: number, fn: () => void) => {
    const id = window.setTimeout(fn, ms)
    timers.push(id)
  }
  const { card, open, close } = createSecretDialog(
    'tty-dialog',
    'TTY1 // GRIPTAPE',
    () => {
      for (const id of timers) clearTimeout(id)
    },
    'tty',
  )

  const head = document.createElement('div')
  head.className = 'sec-head'
  const title = document.createElement('span')
  title.className = 'sec-title'
  title.textContent = 'TTY1 // GRIPTAPE'
  const closeBtn = document.createElement('button')
  closeBtn.type = 'button'
  closeBtn.className = 'sec-btn inv'
  closeBtn.dataset.quietClick = '1'
  closeBtn.textContent = '[X]'
  closeBtn.ariaLabel = copy.close
  closeBtn.addEventListener('click', () => close())
  head.append(title, closeBtn)

  const log = document.createElement('div')
  log.className = 'tty-log'
  log.setAttribute('role', 'log')
  log.setAttribute('aria-live', 'polite')

  const form = document.createElement('form')
  form.className = 'tty-form'
  const prompt = document.createElement('span')
  prompt.className = 'tty-prompt'
  prompt.textContent = 'tty1:$'
  const input = document.createElement('input')
  input.type = 'text'
  input.size = 1
  input.className = 'tty-in'
  input.autocomplete = 'off'
  input.spellcheck = false
  input.ariaLabel = 'Terminal command'
  input.placeholder = 'help'
  const runBtn = document.createElement('button')
  runBtn.type = 'submit'
  runBtn.className = 'sec-btn inv'
  runBtn.dataset.quietClick = '1'
  runBtn.textContent = copy.ttyRun
  form.append(prompt, input, runBtn)

  const chips = document.createElement('div')
  chips.className = 'tty-chips'

  let inVim = false
  const history: string[] = []
  let histIdx = -1

  const print = (text: string, tone: 'out' | 'cmd' | 'sig' = 'out') => {
    const line = document.createElement('div')
    line.className = 'tty-line'
    if (tone !== 'out') line.dataset.tone = tone
    line.textContent = text
    log.append(line)
    log.scrollTop = log.scrollHeight
  }

  const syncPrompt = () => {
    prompt.textContent = inVim ? 'VIM:' : 'tty1:$'
    input.placeholder = inVim ? ':q!' : 'help'
  }

  const ping = (kind: 'ok' | 'ping' | 'warn' | 'tty') => dispatchEvent(new CustomEvent('tv:egg', { detail: { kind } }))

  const run = (raw: string) => {
    const cmd = raw.trim()
    if (!cmd) return
    history.unshift(cmd)
    if (history.length > 24) history.pop()
    histIdx = -1
    print(`${inVim ? '[vim]' : '$'} ${cmd}`, 'cmd')

    if (inVim) {
      if (cmd === ':q!' || cmd === ':wq' || cmd === ':x' || cmd === 'ZQ') {
        inVim = false
        syncPrompt()
        print('escaped vim cleanly.', 'sig')
        ping('ok')
        ctx.mark('vim', 'VIM ESCAPED', ':q! // clean exit', 'degauss')
        return
      }
      print('E37: No write since last change (type :q! to override)', 'sig')
      ping('warn')
      return
    }

    const parts = cmd.split(/\s+/)
    const headCmd = (parts[0] ?? '').toLowerCase()
    const arg = parts.slice(1).join(' ')

    if (headCmd === 'help') {
      ping('ping')
      print('cmds: help | ls | whoami | neofetch | ch 00..10 | capture <word>')
      print('      vim | pong | breach | service | degauss | clear | exit')
    } else if (headCmd === 'ls') {
      ping('ping')
      print('hero/  education/  learning/  life/  albums/  films/  books/  projects/  future/  contact/')
      print(`.secrets  [${ctx.found.size}/${SECRETS.length} - run "service" to inspect]`, 'sig')
    } else if (headCmd === 'whoami') {
      ping('ping')
      print('alexander // kbtu almaty // linux + devops + sre')
    } else if (headCmd === 'neofetch') {
      ping('ok')
      print('OS: Omarchy Arch Linux (static CRT edition)')
      print('Shell: griptape tty1 // WebGL2 + Three.js + WebAudio')
      print(`Signals: ${ctx.found.size}/${SECRETS.length} nodes unlocked`)
    } else if (headCmd === 'clear') {
      ping('ping')
      log.textContent = ''
    } else if (headCmd === 'exit' || headCmd === 'quit') {
      close()
    } else if (headCmd === 'service') {
      close(true)
      ctx.openService()
    } else if (headCmd === 'pong') {
      close(true)
      ctx.openPong()
    } else if (headCmd === 'breach') {
      close(true)
      ctx.openBreach()
    } else if (headCmd === 'degauss') {
      dispatchEvent(new Event('tv:degauss'))
      ctx.host.degauss()
      print('degauss coil discharged.', 'sig')
    } else if (headCmd === 'vim' || headCmd === 'vi' || headCmd === 'nvim') {
      inVim = true
      syncPrompt()
      print('~')
      print('~  VIM - trapped in /etc/griptape.conf')
      print('~  Esc will not save you. Type :q! to exit.', 'sig')
      ping('tty')
    } else if (headCmd === 'ch') {
      const n = Number(arg)
      if (arg === '00' || n === 0) {
        close(true)
        ctx.openService()
        return
      }
      const target = CH_IDS[n - 1]
      if (target) {
        close(true)
        ctx.host.jump(n === 1 ? 'top' : target)
      } else {
        ping('warn')
        print('usage: ch 00..10', 'sig')
      }
    } else if (headCmd === 'capture') {
      if (arg.length < 2) {
        ping('warn')
        print('usage: capture <word>', 'sig')
        return
      }
      dispatchEvent(new CustomEvent('tty:capture', { detail: { word: arg } }))
      print(`sent "${arg.slice(0, 28)}" to CH-08 capture buffer.`, 'sig')
    } else if (cmd.toLowerCase().startsWith('sudo rm -rf') || cmd.toLowerCase().startsWith('rm -rf')) {
      ping('warn')
      ctx.host.blackwall()
      print('rm: purging /ch-01..10...', 'sig')
      later(420, () => print('kernel: write fault on /dev/crt0'))
      later(920, () => print('nice try - read-only static filesystem.', 'sig'))
    } else if (headCmd === 'sudo') {
      ping('warn')
      print('uid=0 denied: visitor is not in the sudoers file.', 'sig')
    } else {
      ping('warn')
      print(`tty1: command not found: ${headCmd} (type "help")`)
    }
  }

  for (const c of CHIPS) {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'tty-chip inv'
    b.dataset.quietClick = '1'
    b.textContent = c
    b.addEventListener('click', () => {
      run(c)
      input.focus()
    })
    chips.append(b)
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault()
    const val = input.value
    input.value = ''
    run(val)
  })

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && inVim) {
      e.preventDefault()
      e.stopPropagation()
      ping('warn')
      print('-- NORMAL -- (Esc will not exit vim; type :q!)', 'sig')
      return
    }
    if (e.key === 'ArrowUp' && history.length) {
      e.preventDefault()
      histIdx = Math.min(history.length - 1, histIdx + 1)
      input.value = history[histIdx] ?? ''
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      histIdx = Math.max(-1, histIdx - 1)
      input.value = histIdx >= 0 ? (history[histIdx] ?? '') : ''
    }
  })

  print('GRIPTAPE TTY1 // STATIC BROADCAST SHELL')
  print(copy.ttyWelcome)

  card.append(head, log, form, chips)
  open()
  input.focus()
}
