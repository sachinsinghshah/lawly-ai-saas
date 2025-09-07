-- Add user preferences table for caching template data
CREATE TABLE IF NOT EXISTS public.user_preferences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    preference_type TEXT NOT NULL, -- 'company_info', 'personal_info', 'contract_defaults'
    preference_data JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Ensure unique preference types per user
    UNIQUE(user_id, preference_type)
);

-- Enable RLS for user preferences
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for user preferences
CREATE POLICY "Users can view their own preferences" ON public.user_preferences
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own preferences" ON public.user_preferences
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own preferences" ON public.user_preferences
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own preferences" ON public.user_preferences
    FOR DELETE USING (auth.uid() = user_id);

-- Create indexes
CREATE INDEX idx_user_preferences_user_id ON public.user_preferences(user_id);
CREATE INDEX idx_user_preferences_type ON public.user_preferences(preference_type);

-- Insert default company info template for easy reuse
-- This will help users quickly fill out contract forms
INSERT INTO public.user_preferences (user_id, preference_type, preference_data)
SELECT 
    id, 
    'company_info_template',
    '{
        "company_name": "",
        "entity_type": "Private Limited Company",
        "incorporation_act": "Companies Act, 2013",
        "address": "",
        "signatory_name": "",
        "signatory_designation": "Managing Director",
        "jurisdiction_location": "Gurugram (Haryana)"
    }'::jsonb
FROM public.users
ON CONFLICT (user_id, preference_type) DO NOTHING;
