import { Button } from "@/components/ui/button"
import type { IToken } from "@/types"
import { copyTextToClipboard } from "@/utils"
import { Copy, Download } from "lucide-react"

export default function ShortcutSetup({ token }: IToken) {
  const handleClick = () => {
    copyTextToClipboard(token)
  }
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-8 px-4 py-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Set up Shortcut
        </h1>
        <p className="text-[13px] text-muted-foreground">
          Log shifts from your iPhone in one tap. Open this page on your iPhone.
        </p>
      </div>

      <ol className="flex flex-col gap-3">
        <li className="flex items-start gap-4 rounded-xl border bg-card p-4">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-[13px] font-medium tabular-nums">
            1
          </span>
          <div className="flex flex-1 flex-col gap-3">
            <div className="flex flex-col gap-0.5">
              <p className="text-[15px] font-medium">Copy your token</p>
              <p className="text-[13px] text-muted-foreground">
                The Shortcut uses it to add shifts to your account. Do not share
                it.
              </p>
            </div>
            <Button variant="outline" className="w-fit" onClick={handleClick}>
              <Copy className="size-4" />
              Copy token
            </Button>
          </div>
        </li>

        <li className="flex items-start gap-4 rounded-xl border bg-card p-4">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-[13px] font-medium tabular-nums">
            2
          </span>
          <div className="flex flex-1 flex-col gap-3">
            <div className="flex flex-col gap-0.5">
              <p className="text-[15px] font-medium">Add the Shortcut</p>
              <p className="text-[13px] text-muted-foreground">
                Tap the button. The Shortcuts app opens. Tap "Add Shortcut".
              </p>
            </div>
            <Button
              className="w-fit"
              render={
                <a href="https://www.icloud.com/shortcuts/ba12302d8a654ce0b1f6c2b57ae0308c"></a>
              }
            >
              <Download className="size-4" />
              Add to Shortcuts
            </Button>
          </div>
        </li>

        <li className="flex items-start gap-4 rounded-xl border bg-card p-4">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-[13px] font-medium tabular-nums">
            3
          </span>
          <div className="flex flex-col gap-0.5">
            <p className="text-[15px] font-medium">Paste your token</p>
            <p className="text-[13px] text-muted-foreground">
              When the Shortcut asks for your token, paste it. Then run the
              Shortcut to log your first shift.
            </p>
          </div>
        </li>
        <li className="flex items-start gap-4 rounded-xl border bg-card p-4">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-[13px] font-medium tabular-nums">
            4
          </span>
          <div className="flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-0.5">
              <p className="text-[15px] font-medium">
                Make it faster{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </p>
              <p className="text-[13px] text-muted-foreground">
                Pick the way that works for you.
              </p>
            </div>
            <ul className="flex flex-col gap-1.5 text-[13px] text-muted-foreground">
              <li>
                <span className="font-medium text-foreground">Back Tap:</span>{" "}
                Settings → Accessibility → Touch → Back Tap. Choose Double or
                Triple Tap, then choose the Shortcut.
              </li>
              <li>
                <span className="font-medium text-foreground">
                  Action button:
                </span>{" "}
                Settings → Action Button. Choose Shortcut, then choose it.
              </li>
              <li>
                <span className="font-medium text-foreground">
                  Control Center:
                </span>{" "}
                Open Control Center, tap +, then Add a Control → Shortcuts.
              </li>
              <li>
                <span className="font-medium text-foreground">Automation:</span>{" "}
                In Shortcuts, go to Automation → New → Arrive. Choose your
                workplace, then choose this Shortcut. It runs when you get to
                work.
              </li>
            </ul>
          </div>
        </li>
      </ol>
    </main>
  )
}
