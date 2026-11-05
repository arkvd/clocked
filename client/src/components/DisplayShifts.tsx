import { MoreHorizontal, Trash2Icon } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { formatDate } from "@/utils"
import type { Shift, ShiftType } from "@/types"
import { shiftTypes } from "@/types"
import { useState } from "react"

interface DisplayShiftsProps {
  shifts: Shift[] | null
  handleSelectedItem: (item: Shift) => void
  setIsDialogOpen: React.Dispatch<React.SetStateAction<boolean>>
  handleDelete: (id: number) => void
}

export default function DisplayShifts({
  shifts,
  handleSelectedItem,
  setIsDialogOpen,
  handleDelete,
}: DisplayShiftsProps) {
  const [isAlertOpen, setIsAlertOpen] = useState<boolean>(false)
  const [shiftId, setShiftId] = useState<number | null>(null)

  const handleClickDelete = (id: number) => {
    setShiftId(id)
    setIsAlertOpen(true)
  }

  const handleConfirmDelete = () => {
    if (shiftId !== null) {
      handleDelete(shiftId)
    }
    setShiftId(null)
    setIsAlertOpen(false)
  }

  const handleClickEdit = (shift: Shift) => {
    setIsDialogOpen(true)
    handleSelectedItem(shift)
  }

  return (
    <section className="flex flex-col">
      <h2 className="border-b border-border pb-2 text-[13px] text-muted-foreground">
        Shifts
      </h2>
      <ul>
        {shifts?.map((shift) => (
          <li
            key={shift.id}
            className="flex items-center justify-between gap-4 border-b border-border py-3"
          >
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-[15px] font-medium">
                {formatDate(shift.shift_date)}
              </span>
              <span className="text-[13px] text-muted-foreground">
                {shiftTypes[shift.shift_type as ShiftType]}
              </span>
            </div>
            <span className="text-[15px] tabular-nums">
              {shift.shift_hours}
              <span className="ml-0.5 text-muted-foreground">h</span>
            </span>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Button variant="ghost" className="h-8 w-8 p-0" />}
              >
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => handleClickEdit(shift)}>
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleClickDelete(shift.id)}>
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </li>
        ))}
      </ul>
      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/10 text-destructive dark:bg-destructive/20 dark:text-destructive">
              <Trash2Icon />
            </AlertDialogMedia>
            <AlertDialogTitle>Delete shift?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this shift.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel variant="outline">Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={handleConfirmDelete}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
