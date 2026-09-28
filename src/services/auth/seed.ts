import type { AdminScope, AdminUser, ScopedLocation } from "@/types/auth";

/** Sees every location. */
const GLOBAL_SCOPE: AdminScope = {
  mode: "global",
  types: ["warehouse", "darkstore"],
  warehouseKeys: [],
  storeIds: [],
  primary: null,
};

/** A role with no location class of its own (finance, catalog, support, rider). */
const NO_LOCATION_SCOPE: AdminScope = { ...GLOBAL_SCOPE, types: [] };

const WAREHOUSE_SCOPE: AdminScope = {
  mode: "location",
  types: ["warehouse"],
  warehouseKeys: ["chennai-hub"],
  storeIds: [],
  primary: { type: "warehouse", key: "chennai-hub" },
};

const STORE_SCOPE: AdminScope = {
  mode: "location",
  types: ["darkstore"],
  warehouseKeys: [],
  storeIds: ["DS-Adyar-01"],
  primary: { type: "darkstore", key: "DS-Adyar-01" },
};

const CHENNAI_HUB: ScopedLocation = { key: "chennai-hub", code: "WH-CHE-009", name: "Chennai Hub", type: "warehouse" };
const ADYAR_STORE: ScopedLocation = { key: "DS-Adyar-01", code: "DS-Adyar-01", name: "Adyar", type: "darkstore" };

/** Adapted from the Admin Users screen in the approved design (dc.html ~6492). */
export const SEED_ADMIN_USERS: AdminUser[] = [
  {
    id: "U-01",
    name: "Arun K.",
    email: "arun@selorg.in",
    role: "Super Admin",
    locationScope: GLOBAL_SCOPE,
    locations: [],
    scope: "All",
    twoFactorEnabled: true,
    status: "active",
    fullName: "Arun Kumar",
    phone: "+91 98450 10022",
    scopeLabel: "All warehouses and dark stores",
    employeeId: "SEL-EMP-0001",
    reportingTo: "Founder's office",
    joined: "14 Jan 2025",
  },
  {
    id: "U-02",
    name: "Kiran D.",
    email: "kiran@selorg.in",
    role: "Operations Admin",
    locationScope: GLOBAL_SCOPE,
    locations: [],
    scope: "All",
    twoFactorEnabled: true,
    status: "active",
  },
  {
    id: "U-03",
    name: "Mahesh B.",
    email: "mahesh@selorg.in",
    role: "Warehouse Manager",
    locationScope: WAREHOUSE_SCOPE,
    locations: [CHENNAI_HUB],
    scope: "WH-01",
    twoFactorEnabled: true,
    status: "active",
  },
  {
    id: "U-04",
    name: "Nisha R.",
    email: "nisha@selorg.in",
    role: "Dark Store Manager",
    locationScope: STORE_SCOPE,
    locations: [ADYAR_STORE],
    scope: "DS-01",
    twoFactorEnabled: true,
    status: "active",
  },
  {
    id: "U-05",
    name: "Arjun P.",
    email: "arjun@selorg.in",
    role: "Rider Manager",
    locationScope: NO_LOCATION_SCOPE,
    locations: [],
    scope: "All hubs",
    twoFactorEnabled: false,
    status: "active",
  },
  {
    id: "U-06",
    name: "Pooja V.",
    email: "pooja@selorg.in",
    role: "Customer Support",
    locationScope: NO_LOCATION_SCOPE,
    locations: [],
    scope: "Global",
    twoFactorEnabled: true,
    status: "active",
  },
  {
    id: "U-07",
    name: "Latha S.",
    email: "latha@selorg.in",
    role: "Finance Admin",
    locationScope: NO_LOCATION_SCOPE,
    locations: [],
    scope: "All",
    twoFactorEnabled: true,
    status: "active",
  },
  {
    id: "U-08",
    name: "Ravi T.",
    email: "ravi@selorg.in",
    role: "Catalog Manager",
    locationScope: NO_LOCATION_SCOPE,
    locations: [],
    scope: "Global",
    twoFactorEnabled: false,
    status: "active",
  },
];
