-- Create compliance_deadlines table
CREATE TABLE IF NOT EXISTS public.compliance_deadlines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT,
    deadline_date DATE NOT NULL,
    category TEXT NOT NULL,
    priority_level TEXT DEFAULT 'medium' CHECK (priority_level IN ('low', 'medium', 'high', 'critical')),
    is_recurring BOOLEAN DEFAULT false,
    recurrence_pattern TEXT,
    is_system_generated BOOLEAN DEFAULT true,
    created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create user_reminders table
CREATE TABLE IF NOT EXISTS public.user_reminders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    deadline_id UUID NOT NULL REFERENCES public.compliance_deadlines(id) ON DELETE CASCADE,
    reminder_date TIMESTAMPTZ NOT NULL,
    reminder_type TEXT DEFAULT 'email' CHECK (reminder_type IN ('email', 'sms', 'whatsapp')),
    is_sent BOOLEAN DEFAULT false,
    sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Prevent duplicate reminders for same user and deadline
    UNIQUE(user_id, deadline_id, reminder_date)
);

-- Enable RLS
ALTER TABLE public.compliance_deadlines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_reminders ENABLE ROW LEVEL SECURITY;

-- RLS Policies for compliance_deadlines
CREATE POLICY "Anyone can view compliance deadlines" ON public.compliance_deadlines
    FOR SELECT USING (true);

CREATE POLICY "Users can create custom deadlines" ON public.compliance_deadlines
    FOR INSERT WITH CHECK (auth.uid() = created_by OR created_by IS NULL);

CREATE POLICY "Users can update their own deadlines" ON public.compliance_deadlines
    FOR UPDATE USING (auth.uid() = created_by);

CREATE POLICY "Users can delete their own deadlines" ON public.compliance_deadlines
    FOR DELETE USING (auth.uid() = created_by);

-- RLS Policies for user_reminders
CREATE POLICY "Users can view their own reminders" ON public.user_reminders
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own reminders" ON public.user_reminders
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own reminders" ON public.user_reminders
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own reminders" ON public.user_reminders
    FOR DELETE USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX idx_compliance_deadlines_date ON public.compliance_deadlines(deadline_date);
CREATE INDEX idx_compliance_deadlines_category ON public.compliance_deadlines(category);
CREATE INDEX idx_user_reminders_user ON public.user_reminders(user_id);
CREATE INDEX idx_user_reminders_date ON public.user_reminders(reminder_date);

-- Insert sample compliance deadlines
INSERT INTO public.compliance_deadlines (title, description, deadline_date, category, priority_level, is_recurring, recurrence_pattern, is_system_generated) VALUES
-- January 2025
('GST Return Filing - GSTR-3B', 'Monthly GST return filing for regular taxpayers', '2025-01-20', 'GST', 'high', true, 'monthly', true),
('TDS Return - 24Q (Q3 FY25)', 'Quarterly TDS return for salary payments', '2025-01-31', 'TDS', 'high', true, 'quarterly', true),
('Income Tax Advance Tax (Q3)', 'Third quarter advance tax payment', '2025-01-15', 'Income Tax', 'medium', true, 'quarterly', true),

-- February 2025
('GST Return Filing - GSTR-3B', 'Monthly GST return filing for regular taxpayers', '2025-02-20', 'GST', 'high', true, 'monthly', true),
('PF Return Filing', 'Monthly PF return filing', '2025-02-15', 'PF/ESI', 'medium', true, 'monthly', true),
('Annual Information Return (AIR)', 'Filing of Annual Information Return', '2025-02-28', 'Income Tax', 'medium', false, null, true),

-- March 2025
('GST Return Filing - GSTR-3B', 'Monthly GST return filing for regular taxpayers', '2025-03-20', 'GST', 'high', true, 'monthly', true),
('Income Tax Return (ITR) - Individual', 'Individual Income Tax Return filing', '2025-03-31', 'Income Tax', 'high', true, 'yearly', true),
('Company Annual Filing', 'Annual filing with MCA', '2025-03-30', 'Company Law', 'critical', true, 'yearly', true),

-- April 2025
('GST Return Filing - GSTR-3B', 'Monthly GST return filing for regular taxpayers', '2025-04-20', 'GST', 'high', true, 'monthly', true),
('TDS Return - 26Q (Q4 FY25)', 'Quarterly TDS return for non-salary payments', '2025-04-30', 'TDS', 'high', true, 'quarterly', true),
('PF Annual Return', 'Annual PF return filing', '2025-04-30', 'PF/ESI', 'medium', true, 'yearly', true),

-- May 2025
('GST Return Filing - GSTR-3B', 'Monthly GST return filing for regular taxpayers', '2025-05-20', 'GST', 'high', true, 'monthly', true),
('GDPR Compliance Review', 'Annual GDPR compliance review and documentation', '2025-05-25', 'Data Protection', 'medium', true, 'yearly', true),

-- June 2025
('GST Return Filing - GSTR-3B', 'Monthly GST return filing for regular taxpayers', '2025-06-20', 'GST', 'high', true, 'monthly', true),
('Income Tax Advance Tax (Q1)', 'First quarter advance tax payment for FY26', '2025-06-15', 'Income Tax', 'medium', true, 'quarterly', true),
('Company Law Compliance Audit', 'Annual company law compliance audit', '2025-06-30', 'Company Law', 'high', true, 'yearly', true),

-- July 2025
('GST Return Filing - GSTR-3B', 'Monthly GST return filing for regular taxpayers', '2025-07-20', 'GST', 'high', true, 'monthly', true),
('TDS Return - 24Q (Q1 FY26)', 'Quarterly TDS return for salary payments', '2025-07-31', 'TDS', 'high', true, 'quarterly', true),

-- August 2025
('GST Return Filing - GSTR-3B', 'Monthly GST return filing for regular taxpayers', '2025-08-20', 'GST', 'high', true, 'monthly', true),
('PF Return Filing', 'Monthly PF return filing', '2025-08-15', 'PF/ESI', 'medium', true, 'monthly', true),

-- September 2025
('GST Return Filing - GSTR-3B', 'Monthly GST return filing for regular taxpayers', '2025-09-20', 'GST', 'high', true, 'monthly', true),
('Income Tax Advance Tax (Q2)', 'Second quarter advance tax payment for FY26', '2025-09-15', 'Income Tax', 'medium', true, 'quarterly', true),
('Data Protection Impact Assessment', 'Annual DPIA review and update', '2025-09-30', 'Data Protection', 'medium', true, 'yearly', true),

-- October 2025
('GST Return Filing - GSTR-3B', 'Monthly GST return filing for regular taxpayers', '2025-10-20', 'GST', 'high', true, 'monthly', true),
('TDS Return - 26Q (Q2 FY26)', 'Quarterly TDS return for non-salary payments', '2025-10-31', 'TDS', 'high', true, 'quarterly', true),

-- November 2025
('GST Return Filing - GSTR-3B', 'Monthly GST return filing for regular taxpayers', '2025-11-20', 'GST', 'high', true, 'monthly', true),
('Annual Board Meeting', 'Annual board meeting and resolutions', '2025-11-30', 'Company Law', 'medium', true, 'yearly', true),

-- December 2025
('GST Return Filing - GSTR-3B', 'Monthly GST return filing for regular taxpayers', '2025-12-20', 'GST', 'high', true, 'monthly', true),
('Income Tax Advance Tax (Q3)', 'Third quarter advance tax payment for FY26', '2025-12-15', 'Income Tax', 'medium', true, 'quarterly', true),
('Year-end Compliance Review', 'Annual compliance review and documentation', '2025-12-31', 'Company Law', 'high', true, 'yearly', true)

ON CONFLICT (title, deadline_date) DO NOTHING;
