# bedtime

A Claude Code mod that asks "Are you sure you should be working this late?" when you send a message late in the day.

It doesn't stop you, it just nags you. **Yes** and your message goes through (and you won't be asked again for 30 minutes). Answer **No** and the message is held back and left ready for trying in the morning.

It's designed to be a check on the "just one more prompt" impulse and not a hard guardian of your time.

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

If you mess the values up - it just uses the default.

## Details

- Only messages typed at the claude code prompt are checked.
- Escape counts as **No**.

## License

MIT, see [LICENSE](LICENSE).
