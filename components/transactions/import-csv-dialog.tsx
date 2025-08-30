"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useDropzone } from "react-dropzone"
import Papa from "papaparse"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Upload } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface ImportCsvDialogProps {
  children: React.ReactNode
}

interface CsvRow {
  [key: string]: string
}

interface ColumnMapping {
  date: string
  description: string
  amount: string
  merchant?: string
  accountName: string
}

export function ImportCsvDialog({ children }: ImportCsvDialogProps) {
  const [open, setOpen] = useState(false)
  const [csvData, setCsvData] = useState<CsvRow[]>([])
  const [csvHeaders, setCsvHeaders] = useState<string[]>([])
  const [columnMapping, setColumnMapping] = useState<ColumnMapping>({
    date: "",
    description: "",
    amount: "",
    merchant: "",
    accountName: "",
  })
  const [isImporting, setIsImporting] = useState(false)
  const [step, setStep] = useState<"upload" | "mapping" | "preview">("upload")
  const router = useRouter()
  const { toast } = useToast()

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (file) {
      Papa.parse(file, {
        complete: (results) => {
          const headers = results.data[0] as string[]
          const data = results.data.slice(1) as CsvRow[]
          setCsvHeaders(headers)
          setCsvData(data)
          setStep("mapping")
        },
        header: false,
        skipEmptyLines: true,
      })
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "text/csv": [".csv"],
      "application/vnd.ms-excel": [".csv"],
    },
    multiple: false,
  })

  const handleImport = async () => {
    if (!columnMapping.date || !columnMapping.description || !columnMapping.amount || !columnMapping.accountName) {
      toast({
        title: "Missing mappings",
        description: "Please map all required columns before importing.",
        variant: "destructive",
      })
      return
    }

    setIsImporting(true)
    try {
      const transactions = csvData.map((row) => ({
        date: row[columnMapping.date],
        description: row[columnMapping.description],
        amount: Number.parseFloat(row[columnMapping.amount]),
        merchant: columnMapping.merchant ? row[columnMapping.merchant] : null,
        accountName: row[columnMapping.accountName],
      }))

      const response = await fetch("/api/transactions/import", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ transactions }),
      })

      if (!response.ok) {
        throw new Error("Failed to import transactions")
      }

      const result = await response.json()

      toast({
        title: "Import successful",
        description: `Successfully imported ${result.imported} transactions.`,
      })

      // Reset state
      setCsvData([])
      setCsvHeaders([])
      setColumnMapping({
        date: "",
        description: "",
        amount: "",
        merchant: "",
        accountName: "",
      })
      setStep("upload")
      setOpen(false)
      router.refresh()
    } catch (error) {
      toast({
        title: "Import failed",
        description: "Failed to import transactions. Please check your data and try again.",
        variant: "destructive",
      })
    } finally {
      setIsImporting(false)
    }
  }

  const renderUploadStep = () => (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
          isDragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:border-primary/50"
        }`}
      >
        <input {...getInputProps()} />
        <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
        <p className="text-lg font-medium mb-2">
          {isDragActive ? "Drop your CSV file here" : "Drag & drop your CSV file here"}
        </p>
        <p className="text-sm text-muted-foreground mb-4">or click to browse files</p>
        <Button variant="outline">Choose File</Button>
      </div>

      <div className="text-sm text-muted-foreground">
        <p className="font-medium mb-2">Expected CSV format:</p>
        <ul className="list-disc list-inside space-y-1">
          <li>Date column (YYYY-MM-DD format preferred)</li>
          <li>Description column</li>
          <li>Amount column (positive for income, negative for expenses)</li>
          <li>Account name column</li>
          <li>Optional: Merchant column</li>
        </ul>
      </div>
    </div>
  )

  const renderMappingStep = () => (
    <div className="space-y-4">
      <div className="text-sm text-muted-foreground mb-4">
        Map your CSV columns to the required fields. Preview shows the first row of data.
      </div>

      <div className="grid gap-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium">Date *</label>
            <Select
              value={columnMapping.date}
              onValueChange={(value) => setColumnMapping((prev) => ({ ...prev, date: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select date column" />
              </SelectTrigger>
              <SelectContent>
                {csvHeaders.map((header, index) => (
                  <SelectItem key={index} value={header}>
                    {header} ({csvData[0]?.[header] || "N/A"})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium">Amount *</label>
            <Select
              value={columnMapping.amount}
              onValueChange={(value) => setColumnMapping((prev) => ({ ...prev, amount: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select amount column" />
              </SelectTrigger>
              <SelectContent>
                {csvHeaders.map((header, index) => (
                  <SelectItem key={index} value={header}>
                    {header} ({csvData[0]?.[header] || "N/A"})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <label className="text-sm font-medium">Description *</label>
          <Select
            value={columnMapping.description}
            onValueChange={(value) => setColumnMapping((prev) => ({ ...prev, description: value }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select description column" />
            </SelectTrigger>
            <SelectContent>
              {csvHeaders.map((header, index) => (
                <SelectItem key={index} value={header}>
                  {header} ({csvData[0]?.[header] || "N/A"})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium">Account Name *</label>
            <Select
              value={columnMapping.accountName}
              onValueChange={(value) => setColumnMapping((prev) => ({ ...prev, accountName: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select account column" />
              </SelectTrigger>
              <SelectContent>
                {csvHeaders.map((header, index) => (
                  <SelectItem key={index} value={header}>
                    {header} ({csvData[0]?.[header] || "N/A"})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium">Merchant (Optional)</label>
            <Select
              value={columnMapping.merchant || "None"}
              onValueChange={(value) => setColumnMapping((prev) => ({ ...prev, merchant: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select merchant column" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="None">None</SelectItem>
                {csvHeaders.map((header, index) => (
                  <SelectItem key={index} value={header}>
                    {header} ({csvData[0]?.[header] || "N/A"})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="flex justify-between">
        <Button variant="outline" onClick={() => setStep("upload")}>
          Back
        </Button>
        <Button
          onClick={() => setStep("preview")}
          disabled={
            !columnMapping.date || !columnMapping.description || !columnMapping.amount || !columnMapping.accountName
          }
        >
          Preview Import
        </Button>
      </div>
    </div>
  )

  const renderPreviewStep = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium">Import Preview</h3>
          <p className="text-sm text-muted-foreground">
            Showing first 5 transactions. {csvData.length} total transactions will be imported.
          </p>
        </div>
        <Badge variant="outline">{csvData.length} transactions</Badge>
      </div>

      <div className="space-y-2 max-h-60 overflow-y-auto">
        {csvData.slice(0, 5).map((row, index) => (
          <Card key={index}>
            <CardContent className="p-3">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium">{row[columnMapping.description]}</p>
                  <div className="flex gap-4 text-sm text-muted-foreground">
                    <span>{row[columnMapping.date]}</span>
                    <span>{row[columnMapping.accountName]}</span>
                    {columnMapping.merchant && row[columnMapping.merchant] && (
                      <span>{row[columnMapping.merchant]}</span>
                    )}
                  </div>
                </div>
                <div
                  className={`font-medium ${
                    Number.parseFloat(row[columnMapping.amount]) > 0 ? "text-chart-3" : "text-chart-5"
                  }`}
                >
                  ${Math.abs(Number.parseFloat(row[columnMapping.amount])).toFixed(2)}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex justify-between">
        <Button variant="outline" onClick={() => setStep("mapping")}>
          Back to Mapping
        </Button>
        <Button onClick={handleImport} disabled={isImporting}>
          {isImporting ? "Importing..." : `Import ${csvData.length} Transactions`}
        </Button>
      </div>
    </div>
  )

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Import Transactions from CSV</DialogTitle>
          <DialogDescription>
            Upload a CSV file to bulk import your transactions. We'll help you map the columns correctly.
          </DialogDescription>
        </DialogHeader>

        {step === "upload" && renderUploadStep()}
        {step === "mapping" && renderMappingStep()}
        {step === "preview" && renderPreviewStep()}
      </DialogContent>
    </Dialog>
  )
}
