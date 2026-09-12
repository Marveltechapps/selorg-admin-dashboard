import type { WorkspaceConfig } from "@/types/common";
import type { ModuleId } from "@/constants/nav";
import { b, kpis, type Row } from "./helpers";

export const BULK_ORDERS_CONFIGS: Partial<Record<ModuleId, WorkspaceConfig>> = {
  "bulk-orders": {
    hint: "B2B bulk orders from institutional clients — pick, pack and dispatch to business addresses",
    flow: [],
    kpis: kpis([
      ["14", "Active"],
      ["46", "Pending dispatch"],
      ["₹18.4L", "Order value"],
      ["8", "B2B clients"],
      ["3", "Exceptions", "var(--red-tx)"],
      ["94%", "Fill rate"],
    ]),
    tabs: ["All Orders", "Pending", "Dispatched", "Exceptions"],
    columns: ["Order", "Client", "Store", "Items", "Value", "Requested", "Dispatched", "Status"],
    rows: {
      "All Orders": [
        ["BLK-4410", "Zomato Hyperpure", "DS-01 Indiranagar", "142 SKUs", "₹2,84,000", "10 Sep", "11 Sep", b("Dispatched", "green")],
        ["BLK-4411", "FreshMenu Kitchens", "DS-02 Koramangala", "88 SKUs", "₹1,46,500", "11 Sep", "—", b("Pending", "amber")],
        ["BLK-4412", "Swiggy Stores", "WH-01 Bommasandra", "210 SKUs", "₹4,12,200", "11 Sep", "—", b("Picking", "amber")],
        ["BLK-4413", "Rebel Foods", "DS-03 HSR Layout", "64 SKUs", "₹98,400", "12 Sep", "—", b("Confirmed", "blue")],
        ["BLK-4414", "Licious B2B", "WH-01 Bommasandra", "38 SKUs", "₹72,800", "12 Sep", "—", b("Exception", "red")],
      ] as Row[],
      Pending: [
        ["BLK-4411", "FreshMenu Kitchens", "DS-02 Koramangala", "88 SKUs", "₹1,46,500", "11 Sep", "—", b("Awaiting dispatch", "amber")],
        ["BLK-4413", "Rebel Foods", "DS-03 HSR Layout", "64 SKUs", "₹98,400", "12 Sep", "—", b("Confirmed", "blue")],
        ["BLK-4415", "BigBasket Pro", "DS-04 Whitefield", "120 SKUs", "₹2,10,000", "13 Sep", "—", b("Pending", "grey")],
        ["BLK-4416", "Metro Cash & Carry", "WH-01 Bommasandra", "480 SKUs", "₹8,64,000", "13 Sep", "—", b("Pending", "grey")],
      ] as Row[],
      Dispatched: [
        ["BLK-4410", "Zomato Hyperpure", "DS-01 Indiranagar", "142 SKUs", "₹2,84,000", "10 Sep", "11 Sep 09:30", b("Delivered", "green")],
        ["BLK-4408", "Swiggy Stores", "WH-01 Bommasandra", "198 SKUs", "₹3,96,000", "09 Sep", "10 Sep 10:15", b("Delivered", "green")],
        ["BLK-4407", "FreshMenu Kitchens", "DS-01 Indiranagar", "76 SKUs", "₹1,18,600", "08 Sep", "09 Sep 08:45", b("Delivered", "green")],
      ] as Row[],
      Exceptions: [
        ["BLK-4414", "Licious B2B", "WH-01 Bommasandra", "38 SKUs", "₹72,800", "12 Sep", "—", b("Short supply", "red")],
        ["BLK-4409", "Metro Cash & Carry", "DS-05 Jayanagar", "92 SKUs", "₹1,84,000", "10 Sep", "11 Sep", b("Partial", "amber")],
        ["BLK-4406", "Rebel Foods", "DS-02 Koramangala", "54 SKUs", "₹86,400", "07 Sep", "08 Sep", b("Disputed", "red")],
      ] as Row[],
    },
  },

  "bulk-dispatch": {
    hint: "Load planning for bulk B2B dispatches — vehicle assignment, bag loading and route confirmation",
    flow: [],
    kpis: kpis([
      ["5", "Loads today"],
      ["3", "Assigned"],
      ["1", "In progress"],
      ["42", "Bags to load"],
      ["3", "Vehicles"],
      ["96%", "On time"],
    ]),
    tabs: ["Today's loads", "Assigned", "Completed"],
    columns: ["Load plan", "Vehicle", "Driver", "Origin", "Destination", "Bags", "Weight", "Status"],
    rows: {
      "Today's loads": [
        ["LP-2210", "KA-05-AB-1122", "Raju Naik", "WH-01 Bommasandra", "Zomato Hyperpure, BTM", "18", "480 kg", b("In progress", "amber")],
        ["LP-2211", "KA-05-AC-4488", "Suresh Gowda", "DS-02 Koramangala", "FreshMenu, Marathahalli", "12", "310 kg", b("Assigned", "blue")],
        ["LP-2212", "KA-01-AK-7710", "Ravi Shankar", "WH-01 Bommasandra", "Swiggy Stores, Indiranagar", "22", "620 kg", b("Loading", "amber")],
        ["LP-2213", "KA-05-AB-1122", "Raju Naik", "WH-01 Bommasandra", "Rebel Foods, Koramangala", "8", "190 kg", b("Scheduled", "grey")],
      ] as Row[],
      Assigned: [
        ["LP-2211", "KA-05-AC-4488", "Suresh Gowda", "DS-02 Koramangala", "FreshMenu, Marathahalli", "12", "310 kg", b("Assigned", "blue")],
        ["LP-2212", "KA-01-AK-7710", "Ravi Shankar", "WH-01 Bommasandra", "Swiggy Stores, Indiranagar", "22", "620 kg", b("Loading", "amber")],
        ["LP-2213", "KA-05-AB-1122", "Raju Naik", "WH-01 Bommasandra", "Rebel Foods, Koramangala", "8", "190 kg", b("Assigned", "blue")],
      ] as Row[],
      Completed: [
        ["LP-2209", "KA-05-AB-1122", "Raju Naik", "WH-01 Bommasandra", "BigBasket Pro, Whitefield", "24", "680 kg", b("Delivered", "green")],
        ["LP-2208", "KA-05-AC-4488", "Suresh Gowda", "DS-01 Indiranagar", "Metro Cash & Carry, Yeshwanthpur", "16", "420 kg", b("Delivered", "green")],
        ["LP-2207", "KA-01-AK-7710", "Ravi Shankar", "WH-01 Bommasandra", "Licious B2B, Whitefield", "10", "240 kg", b("Delivered", "green")],
      ] as Row[],
    },
  },

  "bulk-track": {
    hint: "Real-time consignment visibility from dispatch to delivery confirmation",
    flow: [],
    kpis: kpis([
      ["8", "Active consignments"],
      ["3", "In transit"],
      ["2", "Out for delivery"],
      ["1", "Delayed", "var(--red-tx)"],
      ["2", "Delivered today"],
      ["98%", "On time"],
    ]),
    tabs: ["Active", "In transit", "Delivered", "Exceptions"],
    columns: ["Consignment", "Client", "Origin", "Destination", "Vehicle", "Dispatched", "ETA", "Status"],
    rows: {
      Active: [
        ["CON-8810", "Zomato Hyperpure", "WH-01 Bommasandra", "BTM Layout", "KA-05-AB-1122", "09:30", "11:00", b("In transit", "blue")],
        ["CON-8811", "FreshMenu Kitchens", "DS-02 Koramangala", "Marathahalli", "KA-05-AC-4488", "10:15", "11:30", b("Out for delivery", "amber")],
        ["CON-8812", "Swiggy Stores", "WH-01 Bommasandra", "Indiranagar", "KA-01-AK-7710", "10:45", "12:00", b("Loading", "amber")],
        ["CON-8813", "Rebel Foods", "DS-03 HSR Layout", "Koramangala", "KA-05-AB-9910", "—", "14:00", b("Scheduled", "grey")],
      ] as Row[],
      "In transit": [
        ["CON-8810", "Zomato Hyperpure", "WH-01 Bommasandra", "BTM Layout", "KA-05-AB-1122", "09:30", "11:00", b("On track", "blue")],
        ["CON-8809", "Metro Cash & Carry", "WH-01 Bommasandra", "Yeshwanthpur", "KA-01-AK-7710", "08:00", "10:30", b("Delayed", "red")],
        ["CON-8808", "BigBasket Pro", "DS-04 Whitefield", "Whitefield KIADB", "KA-05-AC-4488", "09:00", "10:45", b("On track", "blue")],
      ] as Row[],
      Delivered: [
        ["CON-8806", "Licious B2B", "WH-01 Bommasandra", "Whitefield", "KA-05-AB-1122", "07:00", "09:00", b("Delivered", "green")],
        ["CON-8807", "FreshMenu Kitchens", "DS-01 Indiranagar", "Jayanagar", "KA-05-AC-4488", "07:30", "09:15", b("Delivered", "green")],
      ] as Row[],
      Exceptions: [
        ["CON-8809", "Metro Cash & Carry", "WH-01 Bommasandra", "Yeshwanthpur", "KA-01-AK-7710", "08:00", "10:30", b("Delayed 40 min", "red")],
        ["CON-8805", "Rebel Foods", "DS-02 Koramangala", "Koramangala", "KA-05-AB-9910", "06:30", "08:00", b("Partial delivery", "amber")],
      ] as Row[],
    },
  },

  vehicles: {
    hint: "Fleet of delivery and transfer vehicles — live status, driver assignment and maintenance schedule",
    flow: [],
    kpis: kpis([
      ["16", "Total vehicles"],
      ["12", "Active"],
      ["3", "On route"],
      ["1", "Maintenance", "var(--amber-tx)"],
      ["2", "Idle"],
      ["94%", "Fleet uptime"],
    ]),
    tabs: ["All vehicles", "On route", "Maintenance", "Idle"],
    columns: ["Vehicle", "Type", "Driver", "Capacity", "Load", "Last location", "Last ping", "Status"],
    rows: {
      "All vehicles": [
        ["KA-05-AB-1122", "Tata Ace", "Raju Naik", "800 kg", "480 kg", "Bommasandra", "2 min ago", b("On route", "blue")],
        ["KA-05-AC-4488", "Mahindra Bolero", "Suresh Gowda", "1,000 kg", "620 kg", "Koramangala", "4 min ago", b("On route", "blue")],
        ["KA-01-AK-7710", "Tata Ace", "Ravi Shankar", "800 kg", "310 kg", "Whitefield", "1 min ago", b("On route", "blue")],
        ["KA-05-AB-9910", "Ashok Leyland Dost", "Deepak Kumar", "1,200 kg", "0 kg", "WH-01 Bommasandra", "8 min ago", b("Idle", "grey")],
        ["KA-01-AM-3340", "Tata Ace", "—", "800 kg", "—", "WH-01 Bommasandra", "6 h ago", b("Maintenance", "amber")],
        ["KA-05-AJ-5512", "Mahindra Bolero", "Naresh P.", "1,000 kg", "0 kg", "DS-03 HSR Layout", "12 min ago", b("Idle", "grey")],
      ] as Row[],
      "On route": [
        ["KA-05-AB-1122", "Tata Ace", "Raju Naik", "800 kg", "480 kg", "BTM Layout", "2 min ago", b("Delivering", "blue")],
        ["KA-05-AC-4488", "Mahindra Bolero", "Suresh Gowda", "1,000 kg", "620 kg", "Indiranagar", "4 min ago", b("Delivering", "blue")],
        ["KA-01-AK-7710", "Tata Ace", "Ravi Shankar", "800 kg", "310 kg", "Marathahalli", "1 min ago", b("Returning", "blue")],
      ] as Row[],
      Maintenance: [
        ["KA-01-AM-3340", "Tata Ace", "—", "800 kg", "—", "WH-01 Bommasandra", "6 h ago", b("In service", "amber")],
      ] as Row[],
      Idle: [
        ["KA-05-AB-9910", "Ashok Leyland Dost", "Deepak Kumar", "1,200 kg", "0 kg", "WH-01 Bommasandra", "8 min ago", b("Available", "green")],
        ["KA-05-AJ-5512", "Mahindra Bolero", "Naresh P.", "1,000 kg", "0 kg", "DS-03 HSR Layout", "12 min ago", b("Available", "green")],
      ] as Row[],
    },
  },
};
