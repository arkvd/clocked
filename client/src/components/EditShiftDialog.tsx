import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Calendar } from "@/components/ui/calendar"
import { format } from "date-fns"
import { Button } from "@/components/ui/button"
import { CalendarIcon } from "lucide-react"
import type { Shift, ShiftType } from "@/types"
import { shiftTypes } from "@/types"
import { parseShiftDate } from "@/utils"

interface EditShiftDialogProps {
  isDialogOpen: boolean
  setIsDialogOpen: React.Dispatch<React.SetStateAction<boolean>>
  handleSubmit: (event: React.SubmitEvent<HTMLFormElement>) => Promise<void>
  selectedItem: Shift | null
  setSelectedItem: React.Dispatch<React.SetStateAction<Shift | null>>
  handleHoursChange: (e: React.ChangeEvent<HTMLInputElement>) => void
}

export default function EditShiftDialog({
  isDialogOpen,
  setIsDialogOpen,
  handleSubmit,
  selectedItem,
  setSelectedItem,
  handleHoursChange,
}: EditShiftDialogProps) {
  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogContent className="sm:max-w-sm">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edit shift</DialogTitle>
            <DialogDescription>
              Make changes to a shift here. Click save when you&apos;re done.
            </DialogDescription>
          </DialogHeader>
          <FieldGroup className="my-4">
            <Field>
              <Label htmlFor="date">Date</Label>
              <Popover>
                <PopoverTrigger
                  render={
                    <Button
                      variant="outline"
                      data-empty={!selectedItem?.shift_date}
                      className="justify-start text-left font-normal data-[empty=true]:text-muted-foreground"
                    />
                  }
                >
                  <CalendarIcon />
                  {selectedItem?.shift_date ? (
                    format(parseShiftDate(selectedItem?.shift_date), "PPP")
                  ) : (
                    <span>Pick a date</span>
                  )}
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={parseShiftDate(selectedItem?.shift_date || "")}
                    defaultMonth={parseShiftDate(selectedItem?.shift_date || "")}
                    onSelect={(newDate) => {
                      if (!newDate) return
                      setSelectedItem((prev) =>
                        prev
                          ? {
                              ...prev,
                              shift_date: format(newDate, "yyyy-MM-dd"),
                            }
                          : prev
                      )
                    }}
                  />
                </PopoverContent>
              </Popover>
            </Field>
            <Field>
              <Label htmlFor="shiftType">Type</Label>
              <Select
                id="shiftType"
                name="shiftType"
                items={shiftTypes}
                value={selectedItem?.shift_type}
                onValueChange={(newType) => {
                  if (!newType) return
                  setSelectedItem((prev) =>
                    prev ? { ...prev, shift_type: newType as string } : prev
                  )
                }}
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder={`${shiftTypes[selectedItem?.shift_type as ShiftType]}`}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {Object.entries(shiftTypes).map(([key, value]) => (
                      <SelectItem key={key} value={key}>
                        {value}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor="shiftHours">Hours</FieldLabel>
              <Input
                id="shiftHours"
                type="number"
                value={
                  selectedItem?.shift_hours ? selectedItem?.shift_hours : ""
                }
                onChange={handleHoursChange}
                className="[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <DialogClose render={<Button variant="outline">Cancel</Button>} />
            <Button type="submit">Save changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
