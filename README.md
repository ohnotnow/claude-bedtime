# bedtime

A Claude Code mod that asks "Are you sure you should be working this late?" when you send a message after your bedtime.

It's easy to keep going with Claude well into the wee small hours. This mod doesn't stop you, it just makes you decide. Answer **Yes** and your message goes through, and you won't be asked again for 30 minutes. Answer **No** and the message is held back and left in the prompt box for the morning.

## Install

At the prompt of a Claude Code session in your terminal:

```
/plugin install bedtime --marketplace ohnotnow/claude-bedtime
```

Answer `y` to add the marketplace, then pick a scope.

## Settings

Two environment variables, both in 24-hour `HH:MM`:

| Variable | Default | Meaning |
| --- | --- | --- |
| `CLAUDE_BEDTIME` | `20:00` | When "late" starts |
| `CLAUDE_WAKEUP` | `06:00` | When "late" ends |

For example, in your shell profile:

```sh
export CLAUDE_BEDTIME=22:30
```

The window can cross midnight, so the defaults treat 01:30 as late. A value that doesn't parse falls back to the default.

## Details

- Only messages typed at the terminal prompt are checked. `claude -p` runs, the Agent SDK and Remote Control messages go straight through.
- Pressing Escape on the question counts as **No**.
- The 30-minute quiet spell starts over if Claude Code restarts.

## Development

`claude plugin test .` runs the tests in `hooks/register.test.ts`.

## License

MIT, see [LICENSE](LICENSE).
