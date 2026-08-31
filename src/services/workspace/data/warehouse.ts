import type { WorkspaceConfig } from "@/types/common";
import type { ModuleId } from "@/constants/nav";
import { b, kpis, type Row } from "./helpers";

export const WAREHOUSE_CONFIGS: Partial<Record<ModuleId, WorkspaceConfig>> = {
  wh: {
    hint: "WH-01 Bommasandra · central warehouse supplying 5 dark stores",
    flow: [],
    kpis: kpis([
      ["128,410", "Total stock (units)"],
      ["3,284", "Total SKUs"],
      ["11,240", "Reserved"],
      ["612", "Damaged", "var(--red-tx)"],
      ["42", "Low stock", "var(--amber-tx)"],
      ["9", "Out of stock", "var(--red-tx)"],
    ]),
    tabs: ["Activity", "Inbound", "Transfers out", "Alerts"],
    columns: ["Reference", "Type", "Counterparty", "Items", "Operator", "Status", "Updated"],
    rows: {
      Activity: [
        ["GRN-8841", "Receiving", "Freshfarm Agro Pvt Ltd", "214 units", "Mahesh B.", b("Discrepancy", "red"), "12 min ago"],
        ["TR-2291", "Transfer out", "DS-04 Whitefield", "480 units", "Kiran D.", b("In transit", "blue"), "18 min ago"],
        ["PUT-5510", "Putaway", "Zone A · Rack 12", "96 units", "Ganesh R.", b("Completed", "green"), "31 min ago"],
        ["TR-2290", "Transfer out", "DS-01 Indiranagar", "512 units", "Kiran D.", b("Received", "green"), "1 h ago"],
        ["ADJ-1188", "Adjustment", "Damage write-off", "−24 units", "Mahesh B.", b("Approved", "green"), "2 h ago"],
        ["GRN-8840", "Receiving", "Nandini Dairy", "640 units", "Latha S.", b("Completed", "green"), "3 h ago"],
      ] as Row[],
      Inbound: [
        ["PO-4410", "Purchase order", "Freshfarm Agro", "2,400 units", "Procurement", b("Receiving", "amber"), "Today 08:20"],
        ["PO-4409", "Purchase order", "Nandini Dairy", "1,800 units", "Procurement", b("Completed", "green"), "Today 06:05"],
        ["PO-4408", "Purchase order", "Sunrise Oils", "900 units", "Procurement", b("QC pending", "amber"), "Yesterday"],
      ] as Row[],
      "Transfers out": [
        ["TR-2291", "Transfer", "DS-04 Whitefield", "480 units", "Kiran D.", b("Delayed", "red"), "18 min ago"],
        ["TR-2292", "Transfer", "DS-02 Koramangala", "360 units", "Kiran D.", b("Picking", "amber"), "25 min ago"],
        ["TR-2293", "Transfer", "DS-03 HSR Layout", "290 units", "Anil V.", b("Approved", "blue"), "40 min ago"],
      ] as Row[],
      Alerts: [
        ["ALT-771", "Low stock", "SEL-2214 Amul Gold 1L", "118 units", "System", b("Open", "amber"), "9 min ago"],
        ["ALT-770", "Expiry", "SEL-2288 Yoghurt · batch B-4412", "64 units", "System", b("Open", "red"), "1 h ago"],
        ["ALT-768", "Inventory mismatch", "Zone C · Rack 04", "−12 units", "System", b("Investigating", "amber"), "3 h ago"],
      ] as Row[],
    },
  },

  "wh-inv": {
    hint: "Stock held at the central warehouse, by location and batch",
    flow: [],
    kpis: kpis([
      ["3,284", "SKUs"],
      ["117,170", "Available"],
      ["11,240", "Reserved"],
      ["612", "Damaged", "var(--red-tx)"],
      ["86", "Expiring 30d", "var(--amber-tx)"],
      ["₹2.14 Cr", "Inventory value"],
    ]),
    tabs: ["All SKUs", "Low stock", "Expiring", "Damaged"],
    columns: ["SKU", "Product", "Batch", "Expiry", "Available", "Reserved", "Location", "Status"],
    rows: {
      "All SKUs": [
        ["SEL-1102", "Organic Tomato 500g", "B-5510", "12 Sep 26", "1,240", "180", "A · R04 · B12", b("Healthy", "green")],
        ["SEL-2214", "Amul Gold Milk 1L", "B-5488", "02 Sep 26", "118", "96", "C · R01 · B03", b("Low", "amber")],
        ["SEL-4410", "Basmati Rice 5kg", "B-5301", "14 Mar 27", "2,860", "410", "B · R09 · B22", b("Healthy", "green")],
        ["SEL-4415", "Ghee 500ml", "B-5340", "20 Jan 27", "0", "0", "B · R11 · B07", b("Out of stock", "red")],
        ["SEL-1187", "Farm Eggs 12pc", "B-5502", "04 Sep 26", "640", "120", "C · R02 · B08", b("Healthy", "green")],
        ["SEL-2288", "Yoghurt 200g", "B-4412", "30 Aug 26", "64", "12", "C · R01 · B09", b("Expiring", "amber")],
        ["SEL-5501", "Chicken Breast 500g", "B-5519", "29 Aug 26", "210", "40", "D · R01 · B01", b("Expiring", "amber")],
      ] as Row[],
      "Low stock": [
        ["SEL-2214", "Amul Gold Milk 1L", "B-5488", "02 Sep 26", "118", "96", "C · R01 · B03", b("Low", "amber")],
        ["SEL-4419", "Cold Pressed Oil 1L", "B-5288", "10 Dec 26", "88", "60", "B · R11 · B02", b("Low", "amber")],
      ] as Row[],
      Expiring: [
        ["SEL-2288", "Yoghurt 200g", "B-4412", "30 Aug 26", "64", "12", "C · R01 · B09", b("4 days", "red")],
        ["SEL-5501", "Chicken Breast 500g", "B-5519", "29 Aug 26", "210", "40", "D · R01 · B01", b("3 days", "red")],
      ] as Row[],
      Damaged: [
        ["SEL-1010", "Banana Robusta 1kg", "B-5490", "—", "—", "—", "Quarantine · Q1", b("Write-off", "red")],
        ["SEL-1220", "Apple Shimla 1kg", "B-5477", "—", "—", "—", "Quarantine · Q1", b("Pending QC", "amber")],
      ] as Row[],
    },
  },

  inbound: {
    hint: "Purchase order → receiving → quality check → GRN → putaway",
    flow: ["PO", "Expected", "Received", "Qty verified", "Quality check", "Accepted", "GRN", "Putaway"].map((label) => ({
      label,
      actor: "",
    })),
    kpis: kpis([
      ["4", "Shipments today"],
      ["2", "In receiving"],
      ["1", "QC pending", "var(--amber-tx)"],
      ["1", "Discrepancy", "var(--red-tx)"],
      ["214", "Units short", "var(--red-tx)"],
      ["98.2%", "Fill rate"],
    ]),
    tabs: ["Receiving queue", "Quality check", "GRN", "Rejected"],
    columns: ["Reference", "Supplier", "SKU", "Expected", "Received", "Accepted", "Rejected", "Status"],
    rows: {
      "Receiving queue": [
        ["GRN-8841", "Freshfarm Agro", "SEL-2214", "240", "228", "228", "0", b("Discrepancy", "red")],
        ["GRN-8842", "Sunrise Oils", "SEL-4419", "300", "300", "288", "12", b("QC", "amber")],
        ["GRN-8843", "Nandini Dairy", "SEL-2280", "480", "480", "480", "0", b("Accepted", "green")],
        ["GRN-8844", "Green Valley", "SEL-1043", "180", "—", "—", "—", b("Expected", "grey")],
      ] as Row[],
      "Quality check": [
        ["QC-3310", "Sunrise Oils", "SEL-4419", "300", "300", "288", "12", b("In QC", "amber")],
        ["QC-3309", "Freshfarm Agro", "SEL-1102", "600", "600", "594", "6", b("Passed", "green")],
      ] as Row[],
      GRN: [
        ["GRN-8840", "Nandini Dairy", "SEL-2288", "640", "640", "640", "0", b("Closed", "green")],
        ["GRN-8839", "Green Valley", "SEL-1077", "220", "220", "214", "6", b("Closed", "green")],
      ] as Row[],
      Rejected: [
        ["REJ-1120", "Sunrise Oils", "SEL-4419", "300", "300", "288", "12", b("Debit note", "amber")],
        ["REJ-1119", "Freshfarm Agro", "SEL-1102", "600", "600", "594", "6", b("Returned", "grey")],
      ] as Row[],
    },
  },

  putaway: {
    hint: "Warehouse → Zone → Rack → Shelf / Bin → SKU / Batch",
    flow: ["GRN accepted", "Putaway queue", "Location suggested", "Location assigned", "Moved", "Confirmed", "Stock live"].map(
      (label) => ({ label, actor: "" })
    ),
    kpis: kpis([
      ["46", "In queue"],
      ["1,208", "Bins in use"],
      ["92%", "Location accuracy"],
      ["18", "Moves today"],
      ["3", "Audits due", "var(--amber-tx)"],
      ["6.2 min", "Avg putaway"],
    ]),
    tabs: ["Putaway queue", "Confirmed", "Stock moves", "Locations", "Audits"],
    columns: ["Task", "GRN", "SKU", "Quantity", "Batch", "Suggested", "Assigned", "Status"],
    rows: {
      "Putaway queue": [
        ["PUT-5514", "GRN-8843", "SEL-2280", "480", "B-5522", "C · R01 · B04", "C · R01 · B04", b("Ready", "blue")],
        ["PUT-5513", "GRN-8842", "SEL-4419", "288", "B-5520", "B · R11 · B02", "—", b("Awaiting operator", "amber")],
        ["PUT-5512", "GRN-8841", "SEL-2214", "228", "B-5519", "C · R01 · B03", "C · R01 · B03", b("In progress", "amber")],
      ] as Row[],
      Confirmed: [
        ["PUT-5511", "GRN-8840", "SEL-2288", "640", "B-5510", "C · R01 · B09", "C · R01 · B09", b("Confirmed", "green")],
        ["PUT-5510", "GRN-8839", "SEL-1077", "214", "B-5508", "A · R12 · B06", "A · R12 · B06", b("Confirmed", "green")],
      ] as Row[],
      "Stock moves": [
        ["MOV-990", "—", "SEL-4410", "400", "B-5301", "B · R09 · B22", "B · R09 · B18", b("Completed", "green")],
        ["MOV-989", "—", "SEL-1102", "120", "B-5510", "A · R04 · B12", "A · R04 · B10", b("Completed", "green")],
      ] as Row[],
      Locations: [
        ["Zone A", "—", "Fruits & vegetables", "412 SKUs", "—", "32 racks", "78% full", b("Healthy", "green")],
        ["Zone B", "—", "Staples", "508 SKUs", "—", "40 racks", "91% full", b("Near capacity", "amber")],
        ["Zone C", "—", "Dairy & chilled", "286 SKUs", "—", "24 racks", "66% full", b("Healthy", "green")],
        ["Zone D", "—", "Meat & frozen", "96 SKUs", "—", "12 racks", "48% full", b("Healthy", "green")],
      ] as Row[],
      Audits: [
        ["AUD-311", "—", "Zone C · R01", "—", "—", "Cycle count", "Ganesh R.", b("Due today", "amber")],
        ["AUD-310", "—", "Zone B · R09", "—", "—", "Cycle count", "Mahesh B.", b("Completed", "green")],
      ] as Row[],
    },
  },

  transfers: {
    hint: "Replenishment from WH-01 Bommasandra to the dark stores",
    flow: [
      "Requested",
      "Pending approval",
      "Approved",
      "Transfer picking",
      "Ready",
      "Dispatched",
      "In transit",
      "Received",
      "Completed",
    ].map((label) => ({ label, actor: "" })),
    kpis: kpis([
      ["9", "Open transfers"],
      ["3", "Pending approval", "var(--amber-tx)"],
      ["2", "Picking"],
      ["5", "In transit"],
      ["3", "Awaiting receipt"],
      ["1", "Discrepancy", "var(--red-tx)"],
    ]),
    tabs: ["All", "Pending approval", "In transit", "Receiving", "Discrepancy"],
    columns: ["Transfer", "To dark store", "Priority", "Requested", "Approved", "Dispatched", "Received", "Status"],
    rows: {
      All: [
        ["TR-2293", "DS-03 HSR Layout", "Normal", "290", "290", "—", "—", b("Approved", "blue")],
        ["TR-2292", "DS-02 Koramangala", "High", "360", "340", "—", "—", b("Picking", "amber")],
        ["TR-2291", "DS-04 Whitefield", "High", "480", "480", "480", "—", b("Delayed", "red")],
        ["TR-2290", "DS-01 Indiranagar", "Normal", "512", "512", "512", "512", b("Completed", "green")],
        ["TR-2289", "DS-05 Jayanagar", "Low", "180", "180", "180", "168", b("Discrepancy", "red")],
        ["TR-2288", "DS-02 Koramangala", "Normal", "410", "410", "410", "410", b("Completed", "green")],
      ] as Row[],
      "Pending approval": [
        ["TR-2295", "DS-01 Indiranagar", "High", "620", "—", "—", "—", b("Pending approval", "amber")],
        ["TR-2294", "DS-05 Jayanagar", "Normal", "240", "—", "—", "—", b("Pending approval", "amber")],
      ] as Row[],
      "In transit": [
        ["TR-2291", "DS-04 Whitefield", "High", "480", "480", "480", "—", b("Delayed", "red")],
        ["TR-2287", "DS-03 HSR Layout", "Normal", "330", "330", "330", "—", b("In transit", "blue")],
      ] as Row[],
      Receiving: [["TR-2286", "DS-02 Koramangala", "Normal", "300", "300", "300", "220", b("Partially received", "amber")]] as Row[],
      Discrepancy: [["TR-2289", "DS-05 Jayanagar", "Low", "180", "180", "180", "168", b("12 short", "red")]] as Row[],
    },
  },
};
