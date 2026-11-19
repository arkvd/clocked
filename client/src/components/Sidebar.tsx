import { Button } from "@/components/ui/button"
import {
  MenuIcon,
  CalendarClock,
  UserCheck,
  type LucideIcon,
  Smartphone,
} from "lucide-react"
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet"
import { NavLink } from "react-router"
import { cn } from "@/lib/utils"

type RouteType = {
  path: string
  title: string
  className: string
  icon: LucideIcon
}

export default function Sidebar() {
  const routes: RouteType[] = [
    {
      path: "/",
      title: "Shifts",
      className:
        "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium text-foreground",
      icon: CalendarClock,
    },
    {
      path: "/approvals",
      title: "Approvals",
      className:
        "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium text-foreground",
      icon: UserCheck,
    },
    {
      path: "/setup-shortcut",
      title: "Set up Shorcut",
      className:
        "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium text-foreground",
      icon: Smartphone,
    },
  ]
  return (
    <Sheet>
      <SheetTrigger
        render={<Button variant="ghost" size="icon" className="-ml-2 size-8" />}
      >
        <MenuIcon className="size-4" />
        <span className="sr-only">Open menu</span>
      </SheetTrigger>

      <SheetContent
        side="left"
        className="w-60 gap-0 border-r border-border bg-background p-0 sm:max-w-60"
      >
        <SheetHeader className="border-b border-border px-4 py-3">
          <SheetTitle className="text-[15px] font-semibold tracking-tight">
            Clocked
          </SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col gap-0.5 p-2">
          {routes.map((route, key) => {
            return (
              <SheetClose>
                <NavLink
                  key={key}
                  to={route.path}
                  className={({ isActive }) =>
                    isActive
                      ? cn(route.className, "bg-muted")
                      : cn(
                          route.className,
                          "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )
                  }
                >
                  <route.icon className="size-4" />
                  {route.title}
                </NavLink>
              </SheetClose>
            )
          })}
        </nav>
      </SheetContent>
    </Sheet>
  )
}
