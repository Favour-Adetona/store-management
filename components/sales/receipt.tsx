"use client"

import { useRef } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/components/ui/use-toast"

interface ReceiptProps {
  sale: any
  onClose: () => void
}

export function Receipt({ sale, onClose }: ReceiptProps) {
  const receiptRef = useRef<HTMLDivElement>(null)
  const { toast } = useToast()

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString()
  }

  const handlePrint = () => {
    if (receiptRef.current) {
      const printContents = receiptRef.current.innerHTML
      const originalContents = document.body.innerHTML

      document.body.innerHTML = `
        <div style="padding: 20px; font-family: Arial, sans-serif;">
          ${printContents}
        </div>
      `

      window.print()
      document.body.innerHTML = originalContents

      // Show toast after printing
      setTimeout(() => {
        toast({
          title: "Receipt printed",
          description: "The receipt has been sent to your printer.",
        })
      }, 500)
    }
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Receipt</DialogTitle>
        </DialogHeader>

        <div ref={receiptRef} className="space-y-4 py-4">
          <div className="text-center">
            <h3 className="text-lg font-bold">RETAIL OPERATIONS</h3>
            <p className="text-sm text-muted-foreground">Digital Receipt</p>
          </div>

          <div className="text-sm">
            <div className="flex justify-between">
              <span>Receipt #:</span>
              <span>{sale.id}</span>
            </div>
            <div className="flex justify-between">
              <span>Date:</span>
              <span>{formatDate(sale.date)}</span>
            </div>
            <div className="flex justify-between">
              <span>Cashier:</span>
              <span>{sale.userName}</span>
            </div>
          </div>

          <Separator />

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sale.items.map((item: any, index: number) => (
                  <TableRow key={index}>
                    <TableCell>
                      <div>{item.name}</div>
                      <div className="text-xs text-muted-foreground">{item.packaging}</div>
                    </TableCell>
                    <TableCell>{item.quantity}</TableCell>
                    <TableCell>₦{item.price.toFixed(2)}</TableCell>
                    <TableCell>₦{(item.price * item.quantity).toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="space-y-1 text-right">
            <div className="text-sm">Subtotal: ₦{sale.subtotal.toFixed(2)}</div>
            {sale.discount > 0 && (
              <>
                <div className="text-sm">
                  Discount ({sale.discount}%): ₦{sale.discountAmount.toFixed(2)}
                </div>
              </>
            )}
            <div className="text-lg font-bold">Total: ₦{sale.total.toFixed(2)}</div>
          </div>

          <Separator />

          <div className="text-center text-sm text-muted-foreground">
            <p>Thank you for your purchase!</p>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button onClick={handlePrint}>Print Receipt</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
