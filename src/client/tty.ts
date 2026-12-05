/** Lazy-loaded tty1 terminal: unified CRT shell, Tab autocomplete, Ctrl+L clear, and authentic vim trap. */
import { createSecretDialog, readSecretCopy, SECRETS, type SecretCtx } from './secret-ui'

const CH_IDS = ['hero', 'education', 'learning', 'life', 'albums', 'films', 'books', 'projects', 'future', 'contact']
const CMDS = [
  'help',
  'ls',
  'whoami',
  'neofetch',
  'ch',
  'capture',
  'vim',
  'pong',
  'breach',
  'service',
  'degauss',
  'clear',
  'exit',
] as const
const CHIPS = ['help', 'ls', 'neofetch', 'vim', 'pong', 'service'] as const
const VIM_EXIT = new Set([':q!', ':wq', ':wq!', ':x', ':qa!', 'ZZ', 'ZQ'])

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

  const screen = document.createElement('div')
  screen.className = 'tty-screen'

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
  const runBtn = document.createElement('button')
  runBtn.type = 'submit'
  runBtn.className = 'sec-btn inv tty-run'
  runBtn.dataset.quietClick = '1'
  runBtn.textContent = copy.ttyRun
  form.append(prompt, input, runBtn)
  screen.append(log, form)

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
    prompt.textContent = inVim ? '' : 'tty1:$'
    prompt.hidden = inVim
    screen.dataset.vim = inVim ? '1' : ''
  }

  const ping = (kind: 'ok' | 'ping' | 'warn' | 'tty') => dispatchEvent(new CustomEvent('tv:egg', { detail: { kind } }))

  const run = (raw: string) => {
    const cmd = raw.trim()
    if (!cmd) return
    history.unshift(cmd)
    if (history.length > 24) history.pop()
    histIdx = -1
    if (!inVim) print(`tty1:$ ${cmd}`, 'cmd')

    if (inVim) {
      if (VIM_EXIT.has(cmd)) {
        inVim = false
        syncPrompt()
        log.textContent = ''
        print('tty1:$ vim /etc/griptape.conf', 'cmd')
        print('[exited 0]', 'sig')
        ping('ok')
        ctx.mark('vim', 'VIM ESCAPED', 'tty1 // clean exit', 'degauss')
        return
      }
      if (cmd === ':q' || cmd === ':qa') {
        print('E37: No write since last change (add ! to override)', 'sig')
      } else if (cmd === ':w') {
        print('E45: "readonly" option is set', 'sig')
      } else {
        print(`E492: Not an editor command: ${cmd}`, 'sig')
      }
      ping('warn')
      return
    }

    const parts = cmd.split(/\s+/)
    const headCmd = (parts[0] ?? '').toLowerCase()
    const arg = parts.slice(1).join(' ')

    if (headCmd === 'help') {
      ping('ping')
      print('help | ls | whoami | neofetch | ch 00..10 | capture <word>')
      print('vim | pong | breach | service | degauss | clear | exit')
    } else if (headCmd === 'ls') {
      ping('ping')
      print('hero/  education/  learning/  life/  albums/  films/  books/  projects/  future/  contact/')
      print(`.secrets  [${ctx.found.size}/${SECRETS.length}]`, 'sig')
    } else if (headCmd === 'whoami') {
      ping('ping')
      print('alexander // kbtu almaty // linux + devops + sre')
    } else if (headCmd === 'neofetch') {
      ping('ok')
      print('OS: Omarchy Arch Linux (static CRT)')
      print('Shell: griptape tty1 // WebGL2 + Three.js + WebAudio')
      print(`Nodes: ${ctx.found.size}/${SECRETS.length}`)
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
      log.textContent = ''
      print('~')
      print('~  VIM - Vi IMproved')
      print('~  /etc/griptape.conf [readonly]')
      print('~')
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
      print(`captured "${arg.slice(0, 28)}"`, 'sig')
    } else if (cmd.toLowerCase().startsWith('sudo rm -rf') || cmd.toLowerCase().startsWith('rm -rf')) {
      ping('warn')
      ctx.host.blackwall()
      print('rm: purging /ch-01..10...', 'sig')
      later(420, () => print('kernel: write fault on /dev/crt0'))
      later(920, () => print('read-only static filesystem.', 'sig'))
    } else if (headCmd === 'sudo') {
      ping('warn')
      print('uid=0 denied: visitor is not in the sudoers file.', 'sig')
    } else {
      ping('warn')
      print(`tty1: not found: ${headCmd}`)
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

  screen.addEventListener('click', () => input.focus())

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
      ping('ping')
      print('-- NORMAL --')
      return
    }
    if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault()
      if (!inVim) log.textContent = ''
      return
    }
    if (e.key === 'Tab' && !inVim) {
      e.preventDefault()
      const cur = input.value.trim().toLowerCase()
      if (!cur) return
      const match = CMDS.find((c) => c.startsWith(cur))
      if (match) input.value = match === 'ch' || match === 'capture' ? `${match} ` : match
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

  print('GRIPTAPE TTY1 // ARCH LINUX (STATIC)')
  print(copy.ttyWelcome)

  card.append(head, screen, chips)
  open()
  input.focus()
}
