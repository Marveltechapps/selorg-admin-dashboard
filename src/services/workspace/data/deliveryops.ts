import type { WorkspaceConfig } from "@/types/common";
import type { ModuleId } from "@/constants/nav";
import { b, kpis, type Row } from "./helpers";

export const DELIVERY_OPS_CONFIGS: Partial<Record<ModuleId, WorkspaceConfig>> = {
  deliveries: {
    hint: "Live last-mile deliveries across all dark store zones — rider assignment, ETA and exception management",
    flow: [],
    kpis: kpis([
      ["31", "Active"],
      ["18", "Out for delivery"],
      ["8", "Picked up"],
      ["5", "Assigned"],
      ["2", "Exceptions", "var(--red-tx)"],
      ["11.4 min", "Avg delivery"],
    ]),
    tabs: ["All", "Assigned", "Out for delivery", "Delivered", "Exceptions"],
    columns: ["Order", "Customer", "Rider", "Store", "Zone", "Assigned", "ETA", "Status"],
    rows: {
      All: [
        ["SEL-104831", "Priya Menon", "Arjun K.", "DS-01 Indiranagar", "Indiranagar Zone A", "19:04", "19:16", b("Out for delivery", "blue")],
        ["SEL-104832", "Vikram Nair", "Suresh R.", "DS-02 Koramangala", "Koramangala Zone B", "19:06", "19:20", b("Out for delivery", "blue")],
        ["SEL-104833", "Ananya Bhat", "—", "DS-01 Indiranagar", "Indiranagar Zone C", "—", "—", b("Pending", "grey")],
        ["SEL-104834", "Rahul Sharma", "Deepak M.", "DS-03 HSR Layout", "HSR Sector 6", "19:02", "19:13", b("Picked up", "amber")],
        ["SEL-104835", "Kavitha Rao", "Arjun K.", "DS-01 Indiranagar", "Indiranagar Zone A", "—", "—", b("Exception", "red")],
      ] as Row[],
      Assigned: [
        ["SEL-104836", "Mahesh G.", "Naresh P.", "DS-04 Whitefield", "Whitefield Zone 1", "19:10", "19:24", b("Assigned", "blue")],
        ["SEL-104837", "Latha S.", "Ravi T.", "DS-02 Koramangala", "Koramangala Zone A", "19:08", "19:22", b("Assigned", "blue")],
        ["SEL-104838", "Pradeep K.", "Suresh R.", "DS-03 HSR Layout", "HSR Sector 4", "19:09", "19:21", b("Assigned", "blue")],
        ["SEL-104839", "Divya C.", "Naresh P.", "DS-04 Whitefield", "Whitefield Zone 2", "19:11", "19:25", b("Assigned", "blue")],
      ] as Row[],
      "Out for delivery": [
        ["SEL-104831", "Priya Menon", "Arjun K.", "DS-01 Indiranagar", "Indiranagar Zone A", "19:04", "19:16", b("En route", "blue")],
        ["SEL-104832", "Vikram Nair", "Suresh R.", "DS-02 Koramangala", "Koramangala Zone B", "19:06", "19:20", b("En route", "blue")],
        ["SEL-104840", "Rekha M.", "Deepak M.", "DS-05 Jayanagar", "Jayanagar 4th Block", "18:58", "19:12", b("Arriving", "green")],
      ] as Row[],
      Delivered: [
        ["SEL-104828", "Sanjay P.", "Arjun K.", "DS-01 Indiranagar", "Indiranagar Zone B", "18:42", "18:54", b("Delivered", "green")],
        ["SEL-104827", "Meera T.", "Ravi T.", "DS-02 Koramangala", "Koramangala Zone C", "18:38", "18:51", b("Delivered", "green")],
        ["SEL-104826", "Kiran B.", "Naresh P.", "DS-04 Whitefield", "Whitefield Zone 3", "18:35", "18:48", b("Delivered", "green")],
        ["SEL-104825", "Anita R.", "Suresh R.", "DS-03 HSR Layout", "HSR Sector 2", "18:30", "18:44", b("Delivered", "green")],
      ] as Row[],
      Exceptions: [
        ["SEL-104835", "Kavitha Rao", "Arjun K.", "DS-01 Indiranagar", "Indiranagar Zone A", "19:00", "—", b("Customer unreachable", "red")],
        ["SEL-104822", "Govind S.", "Deepak M.", "DS-03 HSR Layout", "HSR Sector 5", "18:50", "—", b("Address not found", "amber")],
      ] as Row[],
    },
  },

  "bd-overview": {
    hint: "Bulk delivery board — active batches, queued orders and vehicle status at a glance",
    flow: [],
    kpis: kpis([
      ["9", "Bulk batches"],
      ["46", "Orders queued"],
      ["14", "Active deliveries"],
      ["3", "Vehicles en route"],
      ["1", "Exception", "var(--red-tx)"],
      ["96%", "SLA"],
    ]),
    tabs: ["Active batches", "Queue", "Completed"],
    columns: ["Batch", "Vehicle", "Orders", "Stops", "Driver", "Departed", "ETA", "Status"],
    rows: {
      "Active batches": [
        ["BTH-5510", "KA-05-AB-1122", "6", "4", "Raju Naik", "09:30", "11:00", b("In transit", "blue")],
        ["BTH-5511", "KA-05-AC-4488", "8", "5", "Suresh Gowda", "10:00", "11:45", b("Delivering", "amber")],
        ["BTH-5512", "KA-01-AK-7710", "5", "3", "Ravi Shankar", "10:30", "12:00", b("Loading", "amber")],
      ] as Row[],
      Queue: [
        ["BTH-5513", "—", "7", "4", "—", "—", "13:00", b("Awaiting vehicle", "grey")],
        ["BTH-5514", "—", "9", "6", "—", "—", "14:00", b("Pending", "grey")],
        ["BTH-5515", "KA-05-AB-9910", "4", "3", "Deepak Kumar", "—", "12:30", b("Assigned", "blue")],
        ["BTH-5516", "—", "6", "4", "—", "—", "15:00", b("Pending", "grey")],
      ] as Row[],
      Completed: [
        ["BTH-5508", "KA-05-AB-1122", "7", "4", "Raju Naik", "07:00", "09:00", b("Delivered", "green")],
        ["BTH-5509", "KA-05-AC-4488", "8", "5", "Suresh Gowda", "07:30", "09:30", b("Delivered", "green")],
        ["BTH-5507", "KA-01-AK-7710", "6", "4", "Ravi Shankar", "06:30", "08:45", b("Delivered", "green")],
      ] as Row[],
    },
  },

  "bd-queue": {
    hint: "B2B orders awaiting batching and vehicle assignment for bulk delivery runs",
    flow: [],
    kpis: kpis([
      ["46", "Queued orders"],
      ["14", "Being processed"],
      ["8", "Batched"],
      ["3", "Ready for dispatch"],
      ["2", "On hold", "var(--amber-tx)"],
      ["₹4.2L", "Value"],
    ]),
    tabs: ["All queued", "Ready", "On hold"],
    columns: ["Order", "Client", "Items", "Value", "Requested", "Priority", "Batch", "Status"],
    rows: {
      "All queued": [
        ["BLK-4420", "Zomato Hyperpure", "142 SKUs", "₹2,84,000", "13 Sep 08:00", "High", "BTH-5513", b("Batched", "blue")],
        ["BLK-4421", "FreshMenu Kitchens", "88 SKUs", "₹1,46,500", "13 Sep 09:00", "Normal", "—", b("Queued", "grey")],
        ["BLK-4422", "Swiggy Stores", "210 SKUs", "₹4,12,200", "13 Sep 10:00", "High", "BTH-5514", b("Batched", "blue")],
        ["BLK-4423", "Rebel Foods", "64 SKUs", "₹98,400", "13 Sep 11:00", "Low", "—", b("Pending", "grey")],
        ["BLK-4424", "Licious B2B", "38 SKUs", "₹72,800", "13 Sep 11:30", "High", "—", b("On hold", "amber")],
      ] as Row[],
      Ready: [
        ["BLK-4420", "Zomato Hyperpure", "142 SKUs", "₹2,84,000", "13 Sep 08:00", "High", "BTH-5513", b("Ready for dispatch", "green")],
        ["BLK-4422", "Swiggy Stores", "210 SKUs", "₹4,12,200", "13 Sep 10:00", "High", "BTH-5514", b("Ready for dispatch", "green")],
        ["BLK-4425", "BigBasket Pro", "120 SKUs", "₹2,10,000", "13 Sep 08:30", "Normal", "BTH-5515", b("Ready for dispatch", "green")],
      ] as Row[],
      "On hold": [
        ["BLK-4424", "Licious B2B", "38 SKUs", "₹72,800", "13 Sep 11:30", "High", "—", b("Credit check", "amber")],
        ["BLK-4426", "Metro Cash & Carry", "480 SKUs", "₹8,64,000", "13 Sep 12:00", "Normal", "—", b("PO mismatch", "red")],
      ] as Row[],
    },
  },

  "bd-batches": {
    hint: "Delivery batches — groups of bulk orders consolidated per vehicle run for efficient multi-stop delivery",
    flow: [],
    kpis: kpis([
      ["9", "Batches today"],
      ["3", "Active"],
      ["4", "Delivered"],
      ["2", "Pending"],
      ["86", "Orders batched"],
      ["94%", "Success"],
    ]),
    tabs: ["Active", "Delivered", "Pending"],
    columns: ["Batch", "Orders", "Vehicle", "Driver", "Departed", "Delivered", "Stops", "Status"],
    rows: {
      Active: [
        ["BTH-5510", "6", "KA-05-AB-1122", "Raju Naik", "09:30", "—", "4", b("In transit", "blue")],
        ["BTH-5511", "8", "KA-05-AC-4488", "Suresh Gowda", "10:00", "—", "5", b("Delivering", "amber")],
        ["BTH-5512", "5", "KA-01-AK-7710", "Ravi Shankar", "10:30", "—", "3", b("Loading", "amber")],
      ] as Row[],
      Delivered: [
        ["BTH-5508", "7", "KA-05-AB-1122", "Raju Naik", "07:00", "09:00", "4", b("Completed", "green")],
        ["BTH-5509", "8", "KA-05-AC-4488", "Suresh Gowda", "07:30", "09:30", "5", b("Completed", "green")],
        ["BTH-5507", "6", "KA-01-AK-7710", "Ravi Shankar", "06:30", "08:45", "4", b("Completed", "green")],
        ["BTH-5506", "9", "KA-05-AB-9910", "Deepak Kumar", "06:00", "08:20", "6", b("Completed", "green")],
      ] as Row[],
      Pending: [
        ["BTH-5513", "7", "—", "—", "—", "—", "4", b("Awaiting vehicle", "grey")],
        ["BTH-5514", "9", "—", "—", "—", "—", "6", b("Batching", "blue")],
      ] as Row[],
    },
  },

  "bd-route": {
    hint: "Route planning and optimisation for bulk multi-stop delivery runs",
    flow: [],
    kpis: kpis([
      ["6", "Routes today"],
      ["3", "Optimised"],
      ["48", "Stops planned"],
      ["118 km", "Total distance"],
      ["14 min", "Avg stop"],
      ["98%", "On time"],
    ]),
    tabs: ["Today's routes", "Optimising", "Completed"],
    columns: ["Route", "Vehicle", "Driver", "Stops", "Distance", "Estimated", "Actual", "Status"],
    rows: {
      "Today's routes": [
        ["RTE-1810", "KA-05-AB-1122", "Raju Naik", "4", "28 km", "09:30 – 11:00", "—", b("Active", "blue")],
        ["RTE-1811", "KA-05-AC-4488", "Suresh Gowda", "5", "34 km", "10:00 – 11:45", "—", b("Active", "blue")],
        ["RTE-1812", "KA-01-AK-7710", "Ravi Shankar", "3", "18 km", "10:30 – 12:00", "—", b("Optimising", "amber")],
        ["RTE-1813", "KA-05-AB-9910", "Deepak Kumar", "6", "38 km", "13:00 – 15:00", "—", b("Planned", "grey")],
      ] as Row[],
      Optimising: [
        ["RTE-1812", "KA-01-AK-7710", "Ravi Shankar", "3", "18 km", "10:30 – 12:00", "—", b("Algorithm running", "amber")],
        ["RTE-1814", "KA-05-AJ-5512", "Naresh P.", "4", "22 km", "14:00 – 15:30", "—", b("Pending inputs", "grey")],
      ] as Row[],
      Completed: [
        ["RTE-1808", "KA-05-AB-1122", "Raju Naik", "4", "26 km", "07:00 – 09:00", "07:00 – 08:52", b("On time", "green")],
        ["RTE-1809", "KA-05-AC-4488", "Suresh Gowda", "5", "32 km", "07:30 – 09:30", "07:30 – 09:38", b("Slight delay", "amber")],
        ["RTE-1807", "KA-01-AK-7710", "Ravi Shankar", "4", "24 km", "06:30 – 08:45", "06:30 – 08:41", b("On time", "green")],
      ] as Row[],
    },
  },

  "bd-track": {
    hint: "Live GPS tracking for bulk delivery vehicles — location, speed and next stop",
    flow: [],
    kpis: kpis([
      ["6", "Vehicles live"],
      ["3", "On route"],
      ["1", "Loading"],
      ["1", "Returning"],
      ["1", "Parked"],
      ["2", "Deliveries remaining"],
    ]),
    tabs: ["All vehicles", "On route", "Stopped"],
    columns: ["Vehicle", "Driver", "Current location", "Next stop", "Speed", "Last ping", "Orders", "Status"],
    rows: {
      "All vehicles": [
        ["KA-05-AB-1122", "Raju Naik", "Silk Board Junction", "BTM Layout client", "38 km/h", "1 min ago", "2 remaining", b("On route", "blue")],
        ["KA-05-AC-4488", "Suresh Gowda", "Marathahalli Bridge", "Whitefield KIADB", "42 km/h", "2 min ago", "3 remaining", b("On route", "blue")],
        ["KA-01-AK-7710", "Ravi Shankar", "WH-01 Bommasandra", "Zomato BTM", "0 km/h", "3 min ago", "5 pending", b("Loading", "amber")],
        ["KA-05-AB-9910", "Deepak Kumar", "Koramangala 5th Block", "WH-01 Bommasandra", "28 km/h", "4 min ago", "0 remaining", b("Returning", "blue")],
        ["KA-05-AJ-5512", "Naresh P.", "DS-03 HSR Layout", "—", "0 km/h", "6 min ago", "0", b("Parked", "grey")],
        ["KA-01-AM-3340", "—", "WH-01 Bommasandra", "—", "0 km/h", "6 h ago", "—", b("Maintenance", "amber")],
      ] as Row[],
      "On route": [
        ["KA-05-AB-1122", "Raju Naik", "Silk Board Junction", "BTM Layout client", "38 km/h", "1 min ago", "2 remaining", b("Delivering", "blue")],
        ["KA-05-AC-4488", "Suresh Gowda", "Marathahalli Bridge", "Whitefield KIADB", "42 km/h", "2 min ago", "3 remaining", b("Delivering", "blue")],
        ["KA-05-AB-9910", "Deepak Kumar", "Koramangala 5th Block", "WH-01 Bommasandra", "28 km/h", "4 min ago", "0 remaining", b("Returning", "blue")],
      ] as Row[],
      Stopped: [
        ["KA-01-AK-7710", "Ravi Shankar", "WH-01 Bommasandra", "Zomato BTM", "0 km/h", "3 min ago", "5 pending", b("Loading", "amber")],
        ["KA-05-AJ-5512", "Naresh P.", "DS-03 HSR Layout", "—", "0 km/h", "6 min ago", "0", b("Idle", "grey")],
        ["KA-01-AM-3340", "—", "WH-01 Bommasandra", "—", "0 km/h", "6 h ago", "—", b("Maintenance", "amber")],
      ] as Row[],
    },
  },

  "bd-ops": {
    hint: "Vehicle operator directory — shift schedules, delivery performance and compliance",
    flow: [],
    kpis: kpis([
      ["14", "Operators"],
      ["10", "On shift"],
      ["3", "Available"],
      ["1", "Off duty"],
      ["96%", "Attendance"],
      ["4.8", "Avg rating"],
    ]),
    tabs: ["All operators", "On shift", "Off duty"],
    columns: ["Operator", "Vehicle", "Shift", "Orders today", "Distance", "Rating", "License expiry", "Status"],
    rows: {
      "All operators": [
        ["Raju Naik", "KA-05-AB-1122", "06:00 – 15:00", "8", "112 km", "4.9", "30 Jun 27", b("On shift", "green")],
        ["Suresh Gowda", "KA-05-AC-4488", "06:00 – 15:00", "7", "98 km", "4.8", "15 Aug 27", b("On shift", "green")],
        ["Ravi Shankar", "KA-01-AK-7710", "08:00 – 17:00", "4", "64 km", "4.7", "22 Oct 26", b("On shift", "green")],
        ["Deepak Kumar", "KA-05-AB-9910", "08:00 – 17:00", "6", "88 km", "4.6", "10 Jan 27", b("On shift", "green")],
        ["Naresh P.", "KA-05-AJ-5512", "14:00 – 23:00", "0", "0 km", "4.9", "05 Mar 27", b("Available", "blue")],
      ] as Row[],
      "On shift": [
        ["Raju Naik", "KA-05-AB-1122", "06:00 – 15:00", "8", "112 km", "4.9", "30 Jun 27", b("Delivering", "blue")],
        ["Suresh Gowda", "KA-05-AC-4488", "06:00 – 15:00", "7", "98 km", "4.8", "15 Aug 27", b("Delivering", "blue")],
        ["Ravi Shankar", "KA-01-AK-7710", "08:00 – 17:00", "4", "64 km", "4.7", "22 Oct 26", b("Loading", "amber")],
        ["Deepak Kumar", "KA-05-AB-9910", "08:00 – 17:00", "6", "88 km", "4.6", "10 Jan 27", b("Returning", "blue")],
      ] as Row[],
      "Off duty": [
        ["Mahesh Shetty", "—", "—", "—", "—", "4.8", "18 Dec 26", b("Day off", "grey")],
        ["Anil Verma", "—", "—", "—", "—", "4.5", "29 Apr 27", b("Leave", "grey")],
      ] as Row[],
    },
  },

  "bd-exceptions": {
    hint: "Bulk delivery exceptions — failed deliveries, vehicle breakdowns and SLA breaches",
    flow: [],
    kpis: kpis([
      ["5", "Open exceptions"],
      ["2", "Customer unreachable", "var(--amber-tx)"],
      ["1", "Address not found", "var(--amber-tx)"],
      ["1", "Vehicle breakdown", "var(--red-tx)"],
      ["1", "Late delivery", "var(--amber-tx)"],
      ["94%", "Resolution rate"],
    ]),
    tabs: ["Open", "Investigating", "Resolved"],
    columns: ["Exception", "Order", "Client", "Driver", "Zone", "Reported", "Type", "Status"],
    rows: {
      Open: [
        ["EXC-2210", "BLK-4414", "Licious B2B", "Ravi Shankar", "Whitefield Zone 1", "10:45", "Short supply", b("Open", "red")],
        ["EXC-2211", "BLK-4422", "Swiggy Stores", "Raju Naik", "Indiranagar Zone A", "11:10", "Customer unreachable", b("Open", "amber")],
        ["EXC-2212", "BLK-4423", "Rebel Foods", "Suresh Gowda", "Koramangala Zone B", "11:30", "Address not found", b("Open", "amber")],
      ] as Row[],
      Investigating: [
        ["EXC-2209", "BLK-4416", "Metro Cash & Carry", "Deepak Kumar", "Yeshwanthpur", "09:20", "Vehicle breakdown", b("Reassigning", "amber")],
        ["EXC-2208", "BLK-4415", "BigBasket Pro", "Raju Naik", "Whitefield Zone 2", "08:50", "Late delivery", b("Escalated", "red")],
      ] as Row[],
      Resolved: [
        ["EXC-2207", "BLK-4410", "Zomato Hyperpure", "Ravi Shankar", "BTM Layout", "07:30", "Partial delivery", b("Rescheduled", "green")],
        ["EXC-2206", "BLK-4408", "Swiggy Stores", "Suresh Gowda", "Marathahalli", "06:45", "Customer unreachable", b("Delivered next run", "green")],
        ["EXC-2205", "BLK-4407", "FreshMenu Kitchens", "Naresh P.", "Indiranagar Zone B", "06:10", "Access denied", b("Resolved", "green")],
      ] as Row[],
    },
  },
};
