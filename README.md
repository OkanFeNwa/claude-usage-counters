# claude-usage-counters

A tiny Claude Code mod that keeps your **usage percentages** in the status line, right next to the model name:

```
contatori  Contesto 22% | Settimana 50% · Sessione 10%
```

- **Contesto**: how full the context window is.
- **Settimana**: the weekly limit (`seven_day` window).
- **Sessione**: the 5-hour session limit (`five_hour` window).

It touches nothing else: no theme, no colours, no hooks on your prompts or tools. It only calls `$.session.usage()` and `$.ui.status()`.

The limits are reported by the API only after the first reply of a session, so the mod **remembers the last reading** and shows it the moment a new session opens; it refreshes with the real numbers after the first answer. Weekly and session percentages need a subscription plan; without one, only the context figure shows. Parts without a reading are simply left out.

## Installation

From a terminal session of Claude Code:

```
/plugin install contatori --marketplace OkanFeNwa/claude-usage-counters
```

Answer `y` to add the marketplace, then pick a scope. A mod installed at the user scope also loads in the sessions the desktop app starts for its Code tab.

Or, to run it from a local folder in **every** session (Windows):

```powershell
git clone https://github.com/OkanFeNwa/claude-usage-counters.git
setx CLAUDE_CODE_PLUGIN_DIRS "C:\path\to\claude-usage-counters"
```

Then close and reopen Claude.

Repository: https://github.com/OkanFeNwa/claude-usage-counters

## Notes

- The label before the numbers (`contatori`) is the mod's name: Claude shows it in front of every plugin status line and it cannot be hidden. To change it, edit `name` in `.claude-plugin/plugin.json`; it must be lowercase kebab-case.
- Keep **one copy** of the mod only. Two copies (for example a clone plus an installed one) show two status lines.
- The labels are in Italian; change them in `hooks/register.tsx` (`Contesto`, `Settimana`, `Sessione`).
- The mod must be loaded by a Claude Code session; it does nothing in the Chat or Cowork tabs.

## License

MIT
