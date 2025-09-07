-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types
CREATE TYPE subscription_tier AS ENUM ('free', 'pro', 'enterprise');
CREATE TYPE subscription_status AS ENUM ('active', 'inactive', 'canceled', 'past_due');
CREATE TYPE contract_status AS ENUM ('draft', 'generated', 'reviewed', 'finalized');
CREATE TYPE reminder_type AS ENUM ('email', 'sms', 'whatsapp');
CREATE TYPE priority_level AS ENUM ('low', 'medium', 'high');

-- Users table (extends auth.users)
CREATE TABLE public.users (
    id UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT,
    avatar_url TEXT,
    subscription_tier subscription_tier DEFAULT 'free',
    subscription_status subscription_status DEFAULT 'inactive',
    subscription_id TEXT,
    customer_id TEXT,
    trial_ends_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Contract templates table
CREATE TABLE public.contract_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    description TEXT,
    template_content TEXT NOT NULL,
    fields JSONB NOT NULL DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES public.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Contracts table
CREATE TABLE public.contracts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    type TEXT NOT NULL,
    content TEXT NOT NULL,
    status contract_status DEFAULT 'draft',
    template_data JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Compliance deadlines table
CREATE TABLE public.compliance_deadlines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT,
    deadline_date DATE NOT NULL,
    category TEXT NOT NULL,
    is_recurring BOOLEAN DEFAULT false,
    recurrence_pattern TEXT,
    is_system_generated BOOLEAN DEFAULT false,
    created_by UUID REFERENCES public.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- User reminders table
CREATE TABLE public.user_reminders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    deadline_id UUID NOT NULL REFERENCES public.compliance_deadlines(id) ON DELETE CASCADE,
    reminder_date TIMESTAMPTZ NOT NULL,
    is_sent BOOLEAN DEFAULT false,
    reminder_type reminder_type DEFAULT 'email',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Chat history table
CREATE TABLE public.chat_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    response TEXT NOT NULL,
    context JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Compliance checklist table
CREATE TABLE public.compliance_checklist (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    category TEXT NOT NULL,
    item TEXT NOT NULL,
    is_completed BOOLEAN DEFAULT false,
    notes TEXT,
    due_date DATE,
    priority priority_level DEFAULT 'medium',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Audit logs table
CREATE TABLE public.audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.users(id),
    action TEXT NOT NULL,
    resource_type TEXT NOT NULL,
    resource_id TEXT,
    details JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_contracts_user_id ON public.contracts(user_id);
CREATE INDEX idx_contracts_status ON public.contracts(status);
CREATE INDEX idx_contracts_created_at ON public.contracts(created_at);

CREATE INDEX idx_compliance_deadlines_date ON public.compliance_deadlines(deadline_date);
CREATE INDEX idx_compliance_deadlines_category ON public.compliance_deadlines(category);

CREATE INDEX idx_user_reminders_user_id ON public.user_reminders(user_id);
CREATE INDEX idx_user_reminders_deadline_id ON public.user_reminders(deadline_id);
CREATE INDEX idx_user_reminders_date ON public.user_reminders(reminder_date);

CREATE INDEX idx_chat_history_user_id ON public.chat_history(user_id);
CREATE INDEX idx_chat_history_created_at ON public.chat_history(created_at);

CREATE INDEX idx_compliance_checklist_user_id ON public.compliance_checklist(user_id);
CREATE INDEX idx_compliance_checklist_category ON public.compliance_checklist(category);

CREATE INDEX idx_audit_logs_user_id ON public.audit_logs(user_id);
CREATE INDEX idx_audit_logs_resource_type ON public.audit_logs(resource_type);
CREATE INDEX idx_audit_logs_created_at ON public.audit_logs(created_at);

-- Enable Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contract_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.compliance_deadlines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.compliance_checklist ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Users can only see and modify their own data
CREATE POLICY "Users can view own profile" ON public.users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.users
    FOR UPDATE USING (auth.uid() = id);

-- Contracts policies
CREATE POLICY "Users can view own contracts" ON public.contracts
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own contracts" ON public.contracts
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own contracts" ON public.contracts
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own contracts" ON public.contracts
    FOR DELETE USING (auth.uid() = user_id);

-- Contract templates policies (readable by all authenticated users)
CREATE POLICY "Authenticated users can view active templates" ON public.contract_templates
    FOR SELECT USING (auth.role() = 'authenticated' AND is_active = true);

-- Compliance deadlines policies (readable by all authenticated users)
CREATE POLICY "Authenticated users can view compliance deadlines" ON public.compliance_deadlines
    FOR SELECT USING (auth.role() = 'authenticated');

-- User reminders policies
CREATE POLICY "Users can view own reminders" ON public.user_reminders
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own reminders" ON public.user_reminders
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own reminders" ON public.user_reminders
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own reminders" ON public.user_reminders
    FOR DELETE USING (auth.uid() = user_id);

-- Chat history policies
CREATE POLICY "Users can view own chat history" ON public.chat_history
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own chat history" ON public.chat_history
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Compliance checklist policies
CREATE POLICY "Users can view own checklist" ON public.compliance_checklist
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own checklist items" ON public.compliance_checklist
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own checklist items" ON public.compliance_checklist
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own checklist items" ON public.compliance_checklist
    FOR DELETE USING (auth.uid() = user_id);

-- Audit logs policies (readable only by admin users, for now just inserting)
CREATE POLICY "Service can insert audit logs" ON public.audit_logs
    FOR INSERT WITH CHECK (true);

-- Create functions for automatic timestamp updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at columns
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_contracts_updated_at BEFORE UPDATE ON public.contracts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_contract_templates_updated_at BEFORE UPDATE ON public.contract_templates
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_compliance_deadlines_updated_at BEFORE UPDATE ON public.compliance_deadlines
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_reminders_updated_at BEFORE UPDATE ON public.user_reminders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_compliance_checklist_updated_at BEFORE UPDATE ON public.compliance_checklist
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email, full_name, avatar_url)
    VALUES (
        NEW.id,
        NEW.email,
        NEW.raw_user_meta_data->>'full_name',
        NEW.raw_user_meta_data->>'avatar_url'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user signup
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Insert default compliance deadlines (Indian compliance calendar)
INSERT INTO public.compliance_deadlines (title, description, deadline_date, category, is_recurring, recurrence_pattern, is_system_generated) VALUES
-- GST Related
('GST Return Filing (GSTR-1)', 'Monthly GST return filing for outward supplies', '2024-01-11', 'GST', true, 'monthly', true),
('GST Return Filing (GSTR-3B)', 'Monthly GST return filing with tax payment', '2024-01-20', 'GST', true, 'monthly', true),
('Annual GST Return (GSTR-9)', 'Annual GST return filing', '2024-12-31', 'GST', true, 'yearly', true),

-- TDS Related
('TDS Return Filing (24Q)', 'Quarterly TDS return for salary payments', '2024-01-31', 'TDS', true, 'quarterly', true),
('TDS Return Filing (26Q)', 'Quarterly TDS return for non-salary payments', '2024-01-31', 'TDS', true, 'quarterly', true),
('TDS Certificate Issuance', 'Issue TDS certificates to deductees', '2024-01-31', 'TDS', true, 'quarterly', true),

-- Income Tax Related
('Income Tax Return Filing', 'Annual income tax return filing', '2024-07-31', 'Income Tax', true, 'yearly', true),
('Advance Tax Payment (Q1)', 'First installment of advance tax', '2024-06-15', 'Income Tax', true, 'yearly', true),
('Advance Tax Payment (Q2)', 'Second installment of advance tax', '2024-09-15', 'Income Tax', true, 'yearly', true),
('Advance Tax Payment (Q3)', 'Third installment of advance tax', '2024-12-15', 'Income Tax', true, 'yearly', true),
('Advance Tax Payment (Q4)', 'Final installment of advance tax', '2024-03-15', 'Income Tax', true, 'yearly', true),

-- PF/ESI Related
('PF Return Filing', 'Monthly provident fund return filing', '2024-01-25', 'PF/ESI', true, 'monthly', true),
('ESI Return Filing', 'Monthly ESI return filing', '2024-01-21', 'PF/ESI', true, 'monthly', true),

-- Company Law Related
('Board Meeting', 'Quarterly board meeting requirement', '2024-03-31', 'Company Law', true, 'quarterly', true),
('Annual General Meeting', 'Annual general meeting of shareholders', '2024-09-30', 'Company Law', true, 'yearly', true),
('Annual Return Filing (MGT-7)', 'Annual return filing with ROC', '2024-10-30', 'Company Law', true, 'yearly', true),
('Annual Financial Statements', 'Filing of annual financial statements', '2024-09-30', 'Company Law', true, 'yearly', true),

-- DPDP Act Related
('Data Protection Impact Assessment', 'Annual DPIA review and update', '2024-12-31', 'Data Protection', true, 'yearly', true),
('Privacy Policy Update', 'Review and update privacy policy', '2024-06-30', 'Data Protection', true, 'yearly', true),
('Data Breach Notification Setup', 'Ensure data breach notification procedures are in place', '2024-03-31', 'Data Protection', true, 'yearly', true);

-- Insert default contract templates
INSERT INTO public.contract_templates (name, type, description, template_content, fields) VALUES
('Non-Disclosure Agreement', 'NDA', 'Standard non-disclosure agreement template', 
'NON-DISCLOSURE AGREEMENT

This Non-Disclosure Agreement ("Agreement") is entered into on {{date}} between {{party1_name}}, located at {{party1_address}} ("Disclosing Party"), and {{party2_name}}, located at {{party2_address}} ("Receiving Party").

1. CONFIDENTIAL INFORMATION
The Disclosing Party may disclose certain confidential and proprietary information to the Receiving Party.

2. OBLIGATIONS
The Receiving Party agrees to:
- Keep all confidential information strictly confidential
- Not disclose confidential information to third parties
- Use confidential information solely for the purpose of {{purpose}}

3. TERM
This Agreement shall remain in effect for {{duration}} from the date of signing.

4. GOVERNING LAW
This Agreement shall be governed by the laws of {{governing_law}}.

Signed:
{{party1_name}}: _________________________ Date: _________
{{party2_name}}: _________________________ Date: _________',
'{
  "date": {"type": "date", "label": "Agreement Date", "required": true},
  "party1_name": {"type": "text", "label": "Disclosing Party Name", "required": true},
  "party1_address": {"type": "textarea", "label": "Disclosing Party Address", "required": true},
  "party2_name": {"type": "text", "label": "Receiving Party Name", "required": true},
  "party2_address": {"type": "textarea", "label": "Receiving Party Address", "required": true},
  "purpose": {"type": "text", "label": "Purpose of Disclosure", "required": true},
  "duration": {"type": "select", "label": "Duration", "options": ["1 year", "2 years", "3 years", "5 years"], "required": true},
  "governing_law": {"type": "text", "label": "Governing Law", "required": true, "default": "India"}
}'),

('Service Agreement', 'Service', 'Standard service agreement template',
'SERVICE AGREEMENT

This Service Agreement ("Agreement") is entered into on {{date}} between {{service_provider}}, located at {{provider_address}} ("Service Provider"), and {{client_name}}, located at {{client_address}} ("Client").

1. SERVICES
The Service Provider agrees to provide the following services: {{services_description}}

2. PAYMENT TERMS
- Total Amount: {{total_amount}}
- Payment Schedule: {{payment_schedule}}
- Payment Method: {{payment_method}}

3. TIMELINE
- Start Date: {{start_date}}
- Completion Date: {{completion_date}}

4. DELIVERABLES
{{deliverables}}

5. TERMINATION
Either party may terminate this agreement with {{notice_period}} written notice.

6. GOVERNING LAW
This Agreement shall be governed by the laws of {{governing_law}}.

Signed:
{{service_provider}}: _________________________ Date: _________
{{client_name}}: _________________________ Date: _________',
'{
  "date": {"type": "date", "label": "Agreement Date", "required": true},
  "service_provider": {"type": "text", "label": "Service Provider Name", "required": true},
  "provider_address": {"type": "textarea", "label": "Service Provider Address", "required": true},
  "client_name": {"type": "text", "label": "Client Name", "required": true},
  "client_address": {"type": "textarea", "label": "Client Address", "required": true},
  "services_description": {"type": "textarea", "label": "Services Description", "required": true},
  "total_amount": {"type": "text", "label": "Total Amount", "required": true},
  "payment_schedule": {"type": "select", "label": "Payment Schedule", "options": ["Upfront", "50% advance, 50% on completion", "Monthly", "Milestone-based"], "required": true},
  "payment_method": {"type": "text", "label": "Payment Method", "required": true},
  "start_date": {"type": "date", "label": "Start Date", "required": true},
  "completion_date": {"type": "date", "label": "Completion Date", "required": true},
  "deliverables": {"type": "textarea", "label": "Deliverables", "required": true},
  "notice_period": {"type": "select", "label": "Notice Period", "options": ["7 days", "15 days", "30 days"], "required": true},
  "governing_law": {"type": "text", "label": "Governing Law", "required": true, "default": "India"}
}'),

('Employment Contract', 'Employment', 'Standard employment contract template',
'EMPLOYMENT CONTRACT

This Employment Contract ("Agreement") is entered into on {{date}} between {{company_name}}, located at {{company_address}} ("Company"), and {{employee_name}}, located at {{employee_address}} ("Employee").

1. POSITION
The Employee is hired for the position of {{job_title}} in the {{department}} department.

2. COMPENSATION
- Base Salary: {{base_salary}} per {{salary_period}}
- Benefits: {{benefits}}

3. WORKING HOURS
- Standard Hours: {{working_hours}} per {{hours_period}}
- Location: {{work_location}}

4. PROBATION PERIOD
The Employee will be on probation for {{probation_period}}.

5. CONFIDENTIALITY
The Employee agrees to maintain confidentiality of all company information.

6. TERMINATION
- Notice Period: {{notice_period}}
- Termination Conditions: {{termination_conditions}}

7. GOVERNING LAW
This Agreement shall be governed by the laws of {{governing_law}}.

Signed:
{{company_name}}: _________________________ Date: _________
{{employee_name}}: _________________________ Date: _________',
'{
  "date": {"type": "date", "label": "Agreement Date", "required": true},
  "company_name": {"type": "text", "label": "Company Name", "required": true},
  "company_address": {"type": "textarea", "label": "Company Address", "required": true},
  "employee_name": {"type": "text", "label": "Employee Name", "required": true},
  "employee_address": {"type": "textarea", "label": "Employee Address", "required": true},
  "job_title": {"type": "text", "label": "Job Title", "required": true},
  "department": {"type": "text", "label": "Department", "required": true},
  "base_salary": {"type": "text", "label": "Base Salary", "required": true},
  "salary_period": {"type": "select", "label": "Salary Period", "options": ["month", "year"], "required": true},
  "benefits": {"type": "textarea", "label": "Benefits", "required": false},
  "working_hours": {"type": "text", "label": "Working Hours", "required": true},
  "hours_period": {"type": "select", "label": "Hours Period", "options": ["day", "week"], "required": true},
  "work_location": {"type": "text", "label": "Work Location", "required": true},
  "probation_period": {"type": "select", "label": "Probation Period", "options": ["3 months", "6 months", "1 year"], "required": true},
  "notice_period": {"type": "select", "label": "Notice Period", "options": ["30 days", "60 days", "90 days"], "required": true},
  "termination_conditions": {"type": "textarea", "label": "Termination Conditions", "required": false},
  "governing_law": {"type": "text", "label": "Governing Law", "required": true, "default": "India"}
}');




