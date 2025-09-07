-- Fix incomplete RLS policies for delete functionality

-- Drop and recreate the incomplete delete policy for compliance_deadlines
DROP POLICY IF EXISTS "Users can delete their own deadlines" ON public.compliance_deadlines;

CREATE POLICY "Users can delete their own deadlines" ON public.compliance_deadlines
    FOR DELETE USING (
        auth.uid() = created_by 
        AND is_system_generated = false
    );

-- Ensure the delete policy for user_reminders exists
DROP POLICY IF EXISTS "Users can delete their own reminders" ON public.user_reminders;

CREATE POLICY "Users can delete their own reminders" ON public.user_reminders
    FOR DELETE USING (auth.uid() = user_id);

-- Add missing priority_level column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'compliance_deadlines' 
        AND column_name = 'priority_level'
    ) THEN
        ALTER TABLE public.compliance_deadlines 
        ADD COLUMN priority_level TEXT DEFAULT 'medium' 
        CHECK (priority_level IN ('low', 'medium', 'high', 'critical'));
    END IF;
END $$;

-- Fix the conflict clause in sample data (add proper unique constraint)
ALTER TABLE public.compliance_deadlines 
ADD CONSTRAINT unique_deadline_per_date UNIQUE (title, deadline_date);
