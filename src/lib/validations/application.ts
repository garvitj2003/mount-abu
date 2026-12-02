import { z } from "zod";


const STRUCTURE_ORDER = ["NONE", "FENCING", "G", "G+1", "G+2", "G+3"] as const;

const NEW_CONSTRUCTION_NEXT_FLOOR: Record<string, readonly string[]> = {
  NONE: ["FENCING", "G"],
  FENCING: ["G"],
  G: ["G+1"],
  "G+1": ["G+2"],
  "G+2": ["G+3"],
};

export const step1Schema = z.object({
  applicant_name: z.string().min(2, "Applicant name is required"),
  father_name: z.string().min(2, "Father's name is required"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  current_address: z.string().min(5, "Current address is required"),
  property_address: z.string().min(5, "Property address is required"),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
  type: z.enum(["NEW", "RENOVATION"] as const),
  is_emergency_repair: z.boolean().default(false),
  work_description: z.string().min(10, "Please provide a more detailed description"),
  contractor_name: z.string().trim().min(2, "Contractor name is required"),
  is_agriculture_land: z.boolean(),
  property_usage: z.enum(["DOMESTIC", "COMMERCIAL", "GOVERNMENT"] as const),
  ward_id: z.number({ message: "Please select a ward/zone" }).min(1, "Please select a ward/zone"),
  title: z.string(),
  jurisdiction_zone: z.enum(["ULB", "UIT"] as const),
  existing_structure: z.enum(["NONE", "FENCING", "G", "G+1", "G+2", "G+3"] as const),
  construction_floor: z.enum(["NONE", "FENCING", "G", "G+1", "G+2", "G+3", "OTHER"] as const),
  construction_floor_other: z.string().optional().nullable(),
  organization_name: z.string().optional().nullable(),
}).superRefine((data, ctx) => {
  if (data.property_usage !== "DOMESTIC" && (!data.organization_name || !data.organization_name.trim())) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Organization name is required for commercial/government properties",
      path: ["organization_name"],
    });
  }

  if (data.construction_floor === "OTHER") {
    if (!data.construction_floor_other || data.construction_floor_other.trim().length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please specify proposed construction details (e.g., Garden, Road)",
        path: ["construction_floor_other"],
      });
    }
    return;
  }

  if (data.type === "NEW") {
    if (data.existing_structure === "G+3") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Application cannot be created if existing structure is G+3",
        path: ["existing_structure"],
      });
      return;
    }

    const allowed = NEW_CONSTRUCTION_NEXT_FLOOR[data.existing_structure] || [];
    if (!allowed.includes(data.construction_floor)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          data.existing_structure === "NONE"
            ? "Please select proposed construction floor (Fencing or G)"
            : `For existing structure ${data.existing_structure}, proposed floor must be ${allowed.join(" or ")}`,
        path: ["construction_floor"],
      });
    }
  } else if (data.type === "RENOVATION") {
    if (data.existing_structure === "NONE") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please select the existing structure for renovation",
        path: ["existing_structure"],
      });
    }

    if (data.construction_floor === "NONE") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please select the proposed construction floor",
        path: ["construction_floor"],
      });
      return;
    }

    const existingIdx = STRUCTURE_ORDER.indexOf(data.existing_structure);
    const constructionIdx = STRUCTURE_ORDER.indexOf(data.construction_floor);
    if (existingIdx !== -1 && constructionIdx > existingIdx) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Proposed floor cannot exceed existing structure (${data.existing_structure})`,
        path: ["construction_floor"],
      });
    }
  }
});
