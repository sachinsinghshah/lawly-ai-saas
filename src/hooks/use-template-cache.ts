"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

interface UserPreference {
  id?: string;
  user_id: string;
  preference_type: string;
  preference_data: Record<string, unknown>;
  created_at?: string;
  updated_at?: string;
}

interface TemplateCacheData {
  company_info?: {
    company_name: string;
    entity_type: string;
    incorporation_act: string;
    address: string;
    signatory_name: string;
    signatory_designation: string;
    jurisdiction_location: string;
  };
  personal_info?: {
    full_name: string;
    email: string;
    phone: string;
    address: string;
  };
  contract_defaults?: {
    agreement_duration: string;
    survival_period: string;
    jurisdiction_location: string;
  };
}

export function useTemplateCache() {
  const [cacheData, setCacheData] = useState<TemplateCacheData>({});
  const [loading, setLoading] = useState(true);

  const supabase = createClient();

  const loadCacheData = useCallback(async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        setLoading(false);
        return;
      }

      const { data, error } = await (supabase as any)
        .from("user_preferences")
        .select("preference_type, preference_data")
        .eq("user_id", user.id)
        .in("preference_type", ["company_info_template", "personal_info_template", "contract_defaults"]);

      if (error) {
        // Check if it's a table not found error (PGRST106) or relation error
        if (error.code === "PGRST106" || 
            error.message?.includes("relation") || 
            error.message?.includes("does not exist") ||
            error.message?.includes("user_preferences") ||
            error.details?.includes("relation \"public.user_preferences\" does not exist")) {
          // Table doesn't exist yet - silently disable caching
          setCacheData({});
          return;
        }
        // Only log real errors, not missing table errors
        console.warn("Template cache temporarily unavailable:", error.message || error);
        setCacheData({});
        return;
      }

      const cache: TemplateCacheData = {};
      
      data?.forEach((pref: Pick<UserPreference, 'preference_type' | 'preference_data'>) => {
        switch (pref.preference_type) {
          case "company_info_template":
            cache.company_info = pref.preference_data as TemplateCacheData['company_info'];
            break;
          case "personal_info_template":
            cache.personal_info = pref.preference_data as TemplateCacheData['personal_info'];
            break;
          case "contract_defaults":
            cache.contract_defaults = pref.preference_data as TemplateCacheData['contract_defaults'];
            break;
        }
      });

      setCacheData(cache);
    } catch (error: unknown) {
      // Check if it's a database/table error
      const errorMessage = error instanceof Error ? error.message : String(error);
      if (errorMessage.includes("user_preferences") || 
          errorMessage.includes("relation") ||
          errorMessage.includes("does not exist")) {
        // Silently disable caching when table doesn't exist
        setCacheData({});
      } else {
        // Log unexpected errors
        console.warn("Template cache unavailable:", errorMessage);
        setCacheData({});
      }
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    loadCacheData();
  }, [loadCacheData]);

  const saveCacheData = useCallback(async (type: keyof TemplateCacheData, data: Record<string, unknown>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast.error("You must be logged in to save template data");
        return;
      }

      const preferenceType = `${type}_template`;

      const { error } = await (supabase as any)
        .from("user_preferences")
        .upsert({
          user_id: user.id,
          preference_type: preferenceType,
          preference_data: data,
          updated_at: new Date().toISOString(),
        });

      if (error) {
        // Check if it's a table not found error
        if (error.code === "PGRST106" || 
            error.message?.includes("relation") || 
            error.message?.includes("does not exist") ||
            error.message?.includes("user_preferences") ||
            error.details?.includes("relation \"public.user_preferences\" does not exist")) {
          // Silently fail when table doesn't exist - don't show error to user
          // Just update local cache
          setCacheData(prev => ({ ...prev, [type]: data }));
          return;
        }
        throw error;
      }

      // Update local cache
      setCacheData(prev => ({ ...prev, [type]: data }));
      toast.success("Template data saved successfully!");
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error("Error saving template cache:", errorMessage);
      toast.error("Failed to save template data");
    }
  }, [supabase]);

  const getFormDefaults = useCallback((templateType: string): Record<string, unknown> => {
    const defaults: Record<string, unknown> = {};

    // Add company info defaults for business contracts
    if (cacheData.company_info && ["NDA", "Service Agreement", "Employment Contract"].includes(templateType)) {
      const company = cacheData.company_info;
      
      // For party 1 (usually the user's company)
      defaults.party1_name = company.company_name;
      defaults.party1_entity_type = company.entity_type;
      defaults.party1_incorporation_act = company.incorporation_act;
      defaults.party1_address = company.address;
      defaults.party1_signatory_name = company.signatory_name;
      defaults.party1_signatory_designation = company.signatory_designation;
      
      // For single party agreements (like employment contracts)
      defaults.company_name = company.company_name;
      defaults.company_address = company.address;
      defaults.company_signatory = company.signatory_name;
      defaults.company_signatory_designation = company.signatory_designation;
      
      // Common jurisdiction
      defaults.jurisdiction_location = company.jurisdiction_location;
    }

    // Add contract defaults
    if (cacheData.contract_defaults) {
      const contractDefaults = cacheData.contract_defaults;
      defaults.agreement_duration = contractDefaults.agreement_duration;
      defaults.survival_period = contractDefaults.survival_period;
      if (!defaults.jurisdiction_location) {
        defaults.jurisdiction_location = contractDefaults.jurisdiction_location;
      }
    }

    // Add current date defaults
    const today = new Date();
    defaults.agreement_day = today.getDate().toString() + 
      (today.getDate() === 1 || today.getDate() === 21 || today.getDate() === 31 ? "st" :
       today.getDate() === 2 || today.getDate() === 22 ? "nd" :
       today.getDate() === 3 || today.getDate() === 23 ? "rd" : "th");
    
    defaults.agreement_month = today.toLocaleString('default', { month: 'long' });
    defaults.agreement_year = today.getFullYear().toString();

    return defaults;
  }, [cacheData]);

  const clearCache = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) return;

      const { error } = await (supabase as any)
        .from("user_preferences")
        .delete()
        .eq("user_id", user.id)
        .in("preference_type", ["company_info_template", "personal_info_template", "contract_defaults"]);

      if (error) {
        // Check if it's a table not found error
        if (error.code === "PGRST106" || 
            error.message?.includes("relation") || 
            error.message?.includes("does not exist") ||
            error.message?.includes("user_preferences")) {
          // Just clear local cache when table doesn't exist
          setCacheData({});
          toast.success("Template cache cleared successfully!");
          return;
        }
        throw error;
      }

      setCacheData({});
      toast.success("Template cache cleared successfully!");
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error("Error clearing template cache:", errorMessage);
      toast.error("Failed to clear template cache");
    }
  }, [supabase]);

  return {
    cacheData,
    loading,
    saveCacheData,
    getFormDefaults,
    clearCache,
    refreshCache: loadCacheData,
  };
}
