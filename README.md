# Player UX contracts

## Optional TypeScript back navigation

Use `createBackOwnerStack()` from `back-stack.ts` independently of the generated
bindings. `register(handler)` returns an idempotent release function. Call
`dispatch()` once per press: newest first, stop at `true`, skip throwing handlers.
If none consume the press, fall back to normal navigation. Registrations made
during dispatch start on the next press. Release on unmount.

```sh
npx --yes --package typescript@5.9.3 tsc --strict --target es2020 --module commonjs --outDir .build tests/back-stack.ts && node .build/tests/back-stack.js
```

## Bindings

One vocabulary for a media player's interface across browsers, TVs and native apps.
[contract.json](contract.json) defines v1. Use the files in [generated](generated/)
individually; no generator or runtime library needs to ship with your app.

```json
{"device":"remote","context":"playback","key":"left","action":"seek_back"}
```

This `Binding` maps a normalized button to a command, not to a hardware code.
For example, both a keyboard arrow and a directional pad can produce `left`.

## Rules for adapters

* **Controls:** Use `placement` for the default surface. A disabled control must
  explain why in `reason`; hide only actions that do not apply to this content
  or device. Give every visible control an accessible, localized `label`.
* **Input:** `defaults` applies only in playback. In navigation and dialogs,
  arrows move focus, confirm activates the focused item and back dismisses the
  top layer first. Never dispatch a playback shortcut for a consumed event.
  Keep visible controls reachable by directional navigation. Restore focus on close.
* **Tracks:** IDs are stable within an item. Use BCP 47 language tags or null.
  Permit at most one selected audio/description and one subtitle/caption.
  Announce sync warnings and disclose a restart before selection. For both
  track and quality changes `restart_reason` is nonempty iff `change` is `restart`.
* **Quality:** An automatic option is a policy, not a measurement. Dimensions
  are positive pixels, rates positive decimal kbit/s; use null when unknown.
  Height bands start at 1 (sd), 720 (hd), 1080 (fhd) and 2160 (uhd); null
  means unknown. Keep offered renditions separate from observed output.
  Only mark decoded main-program frames achieved. Never block playback on sampling.
* **Accessibility:** Apply text scale as a positive percentage of the default.
  Respect reduced motion and contrast independently. Caption and description
  preferences express intent, not proof that a matching track exists.

## Representation and development

All record fields are required. `?` means nullable, not absent. `int` is a signed
32-bit integer; `text` and `bool` are JSON strings and booleans. Use exact field
names and enum strings (`.value` in Python, `.wire` in Kotlin, `.wire()` in Rust,
string literals in TypeScript). Bindings are types, not runtime validators or
serializers. Validate external data in the adapter. Negotiate a new version
before changing fields or adding cases to closed enums.

Edit the JSON, then run `python3 generate.py` (Python 3.9+). Commit all four
outputs. `python3 generate.py --check` detects drift; `python3 -m unittest -v`
checks coverage and defaults. [CI](.github/workflows/check.yml) also compiles
and executes the examples in `tests/` with TypeScript/Node, Rust and Kotlin/JVM.

MIT licensed.

## Frame stall detector

Create `new FrameStall(windowMs, advanceMs)` from `./frame-stall` per attempt,
using positive safe integers. Feed `sample(timeMs, frameCount, positionMs)`
nonnegative safe integers during active playback. It returns true once when
both thresholds have been reached since the last frame count change.
Invalid samples clear the baseline; backward jumps restart it. Create a fresh
detector after pauses, seeks or source changes. No timers or DOM required.

## Retry window

`new RetryWindow(limit, span)` from `./retry-window` accepts up to `limit`
attempts in `[tick - span, tick]`. `take(tick)` returns a boolean; denials
advance the clock but consume no slots. Zero limit disables attempts. Use
nonnegative safe integers and nondecreasing ticks in one unit. Call `reset()`
to discard the history and restart the clock. No timers or automatic retries.

## Resume point

`resumePoint(at, total, minimum, remaining)` from `./resume-point` returns
`at` when at least `minimum` ticks have elapsed and at least `remaining`
ticks remain. Pass `null` for an unknown total to skip the second check.
Use nonnegative safe integers in one unit. Invalid or out-of-range input
returns `null` (restart). Check completion separately before calling.

## Latest task

Create one `LatestTask` from `./latest-task` per independent lane. Call
`start()` to supersede earlier tasks. Check the returned `current()` before
applying asynchronous results and call `finish()` in a finally block. Finishing
clears `busy` only for the matching task and does not invalidate observers.
`observe()` captures a freshness check without starting work. `cancel()`
invalidates checks, while `close()` also prevents future starts. Neither
stops underlying I/O.

## Focus return

`restore(layout, saved)` from `./focus-return` takes an insertion-ordered
map of row names to item names and a nullable `{ row, item, column }`.
Prefer the item in its original row, then its first appearance elsewhere,
then the old column in the original row (truncate and clamp; nonfinite
means zero). Otherwise return the first available item, or `null` for an
empty layout. Columns are zero-based. No DOM or persistence required.
