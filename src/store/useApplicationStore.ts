import { create } from "zustand";
import { z } from "zod";
import { step1Schema } from "@/lib/validations/application";

export type ApplicationFormData = z.infer<typeof step1Schema>;

interface ApplicationState {
  applicationId: number | null;
  currentStep: number;
  formData: ApplicationFormData;
  
  // Actions
  setApplicationId: (id: number | null) => void;
  setCurrentStep: (step: number) => void;
  updateFormData: (data: Partial<ApplicationFormData>) => void;
  resetApplication: () => void;
}

const initialFormData: ApplicationFormData = {
  applicant_name: "",
  father_name: "",
  email: "",
  current_address: "",
  property_address: "",
  latitude: null,
  longitude: null,
  type: "RENOVATION",
  is_emergency_repair: false,
  work_description: "",
  contractor_name: "",
  is_agriculture_land: false,
  property_usage: "DOMESTIC",
  ward_id: 0,
  title: "Construction/Renovation Permit Request",
  jurisdiction_zone: "ULB",
  existing_structure: "NONE",
  construction_floor: "NONE",
  construction_floor_other: "",
  organization_name: "",
};

export const useApplicationStore = create<ApplicationState>((set) => ({
  applicationId: null,
  currentStep: 1,
  formData: initialFormData,

  setApplicationId: (id) => set({ applicationId: id }),
  setCurrentStep: (step) => set({ currentStep: step }),
  updateFormData: (data) => 
    set((state) => ({ 
      formData: { ...state.formData, ...data } 
    })),
  resetApplication: () => set({ 
    applicationId: null, 
    currentStep: 1, 
    formData: initialFormData,
  }),
}));
