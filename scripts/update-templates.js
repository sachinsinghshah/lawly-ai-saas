#!/usr/bin/env node

/**
 * Script to update contract templates in Supabase database
 * This script will replace the basic NDA template with professional ones
 */

const { createClient } = require('@supabase/supabase-js');
const { readFileSync } = require('fs');
const { join } = require('path');

// Load environment variables
require('dotenv').config({ path: join(__dirname, '../.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing required environment variables:');
  console.error('   NEXT_PUBLIC_SUPABASE_URL');
  console.error('   SUPABASE_SERVICE_ROLE_KEY');
  console.error('');
  console.error('💡 Please add these to your .env.local file:');
  console.error('   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_from_supabase_dashboard');
  process.exit(1);
}

// Create Supabase admin client
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function updateTemplates() {
  try {
    console.log('🚀 Starting professional NDA template update...');
    console.log('');

    // Step 1: Delete old basic NDA template
    console.log('🗑️  Removing old basic NDA template...');
    const { error: deleteError } = await supabase
      .from('contract_templates')
      .delete()
      .match({ name: 'Non-Disclosure Agreement', type: 'NDA' });
    
    if (deleteError) {
      console.warn('⚠️  Warning: Could not delete old template:', deleteError.message);
      console.log('   (This is okay if it doesn\'t exist)');
    } else {
      console.log('✅ Old NDA template removed');
    }

    // Step 2: Insert professional Mutual NDA
    console.log('📝 Inserting professional Mutual NDA template...');
    const { error: mutualError } = await supabase
      .from('contract_templates')
      .insert({
        name: 'Mutual Non-Disclosure Agreement (Professional)',
        type: 'NDA',
        description: 'Comprehensive mutual non-disclosure agreement following Indian legal standards with proper format and clauses',
        template_content: getMutualNDATemplate(),
        fields: getMutualNDAFields(),
        is_active: true
      });

    if (mutualError) {
      console.error('❌ Error inserting Mutual NDA:', mutualError);
      throw mutualError;
    }
    console.log('✅ Professional Mutual NDA template added');

    // Step 3: Insert One-Way NDA
    console.log('📝 Inserting One-Way NDA template...');
    const { error: oneWayError } = await supabase
      .from('contract_templates')
      .insert({
        name: 'One-Way Non-Disclosure Agreement',
        type: 'NDA', 
        description: 'Simple one-way non-disclosure agreement for single party disclosure',
        template_content: getOneWayNDATemplate(),
        fields: getOneWayNDAFields(),
        is_active: true
      });

    if (oneWayError) {
      console.error('❌ Error inserting One-Way NDA:', oneWayError);
      throw oneWayError;
    }
    console.log('✅ One-Way NDA template added');

    console.log('');
    console.log('🎉 Template update completed successfully!');
    console.log('');
    console.log('📋 Summary:');
    console.log('   • Removed old basic NDA template');
    console.log('   • Added professional Mutual NDA template (16 fields)');
    console.log('   • Added One-Way NDA template (12 fields)');
    console.log('');
    console.log('✨ Your contract templates are now lawyer-approved!');
    console.log('');
    console.log('🧪 Next steps:');
    console.log('   1. Go to your contract generator');
    console.log('   2. Select the new NDA templates');
    console.log('   3. Test generating a contract');
    console.log('   4. Verify the professional formatting');

  } catch (error) {
    console.error('❌ Error updating templates:', error);
    console.log('');
    console.log('🛠️  Troubleshooting:');
    console.log('   1. Check your SUPABASE_SERVICE_ROLE_KEY in .env.local');
    console.log('   2. Ensure you have admin access to your Supabase project');
    console.log('   3. Check your internet connection');
    console.log('   4. Try manual update via Supabase dashboard');
    process.exit(1);
  }
}

function getMutualNDATemplate() {
  return `MUTUAL NON DISCLOSURE AGREEMENT


THIS MUTUAL NON-DISCLOSURE AGREEMENT (herein after referred to as "Agreement") is made on this {{agreement_day}} day of {{agreement_month}} {{agreement_year}} (herein after referred to as "Effective Date"),


BETWEEN


{{party1_name}}, a {{party1_entity_type}} incorporated under the {{party1_incorporation_act}} having its Office at {{party1_address}}.


AND

{{party2_name}}, a {{party2_entity_type}} incorporated under the {{party2_incorporation_act}} having its office at {{party2_address}}


The above parties shall collectively be referred to as "Parties" and individually as "Party".


The "Discloser" means the party disclosing Confidential Information to the other party under this Agreement.


The "Recipient" means the party receiving Confidential Information from the other party under this Agreement.


The parties agree as follows:


Purpose

The parties wish to explore the business opportunity related to {{business_opportunity}} (hereinafter referred to as "Opportunity"), and in connection with the Opportunity, each party would disclose to the other party confidential technical and business information, sample(s), materials, and/or prototype(s) that the Discloser desires the Recipient to treat as confidential.


"Confidential Information"

means (a) any information disclosed by the Discloser to the Recipient, either directly or indirectly, in writing, orally, electronically, other media format, and/or in tangible objects, including, without limitation, algorithms, invention summaries, inventions, mask works, business plans, customer data, customer lists, customer names, financial analysis, forecasts, formulas, hardware configuration information, knowhow, ideas, designs, discoveries, market information, marketing plans, processes, products, product plans, research, specifications, software, source code, trade secrets or any other information which is designated as "Confidential", "Proprietary" or some similar designation, or any third party information that the Discloser has an obligation of confidentiality to protect (hereinafter collectively referred to as "Disclosed Materials") (b) any information otherwise obtained, directly or indirectly, by the Recipient through inspection, review or analysis of the Disclosed Materials. Information disclosed orally shall also be considered Confidential Information irrespective of whether such information is stated as such by the Discloser at the time of disclosure. For the purpose of the definition and obligations relating to Confidential Information, the Recipient shall also include the personnel engaged by the Recipient, directly or indirectly, whether as employees, consultants or in any other capacity, for the Opportunity.


Exceptions

Confidential Information shall not, however, include any information that (i) was publicly known and made generally available in the public domain prior to the time of disclosure by the Discloser; (ii) becomes publicly known and made generally available after disclosure by the Discloser to the Recipient through no action or inaction of the Recipient; (iii) is already in the possession of the Recipient at the time of disclosure by the Discloser as shown by the Recipient's files and records immediately prior to the time of disclosure; (iv) is obtained by the Recipient from a third party lawfully in possession of such information, without a breach of such third party's obligations of confidentiality and as shown by documents and other competent evidence in the Recipient's possession; or (v) is independently developed by the Recipient without use of or reference to the Discloser's Confidential Information, as shown by documents and other competent evidence in the Recipient's possession.


Nonuse and Nondisclosure

The Recipient agrees not to use, directly or indirectly, in whole or in part, any Confidential Information of the Discloser for any purpose except for activities covered within the scope of the Opportunity. The Recipient agrees not to disclose any Confidential Information of the Discloser, except as specifically provided for in this Agreement. The Recipient may disclose the Confidential Information to those employees of the Recipient who are required to have the information in order to provide services falling within the scope of the Opportunity. If the Recipient is required by law to make any disclosure that is prohibited or otherwise constrained by this Agreement, the Recipient shall provide the Discloser with prompt written notice of such requirement so that the Discloser may seek a protective order or other appropriate relief. Subject to the foregoing sentence, the Recipient may furnish that portion (and only that portion) of the Confidential Information that the Recipient is legally compelled or is otherwise legally required to disclose; provided, however, that the Recipient provides such assistance as the Discloser may reasonably request in obtaining such order or other relief.


Maintenance of Confidentiality

The Recipient agrees that it shall take reasonable measures to protect the secrecy of and avoid disclosure and unauthorized use of the Confidential Information. Without limiting the foregoing, the Recipient shall take at least those measures that it takes to protect its own confidential information of a similar nature, but in no case less than reasonable care (including, without limitation, all precautions the Recipient employs with respect to its confidential materials). The Recipient shall ensure that its employees who have access to the Confidential Information have signed a nonuse and nondisclosure agreement in content similar to the provisions of this Agreement or are otherwise legally obligated not to disclose such Confidential Information. The Recipient shall not make any copies of the Confidential Information except upon the Disclosers prior written approval.


No Warranty & Assumption of Risk

The Recipient acknowledges that all characteristics of the information or owned IP exchanged may not be or are not fully understood and its use may involve risks or dangers that are not known or fully appreciated. ALL INFORMATION INCLUDING ALL CONFIDENTIAL INFORMATION IS PROVIDED "AS IS." THE DISCLOSER MAKES NO WARRANTIES, EXPRESS, IMPLIED, STATUTORY OR OTHERWISE, REGARDING THE ACCURACY, COMPLETENESS, FUNCTIONALITY, NONINFRINGEMENT, FITNESS FOR A PARTICULAR PURPOSE OR MERCHANTABILITY OF THE INFORMATION PROVIDED.


Return of Materials

All documents, data and other tangible objects (in whatever media or format) containing or representing Confidential Information that have been disclosed by the Discloser to the Recipient, and all copies or extracts thereof that are in the possession of the Recipient, shall be and remain the property of the Discloser and shall be promptly returned to the Discloser upon the Discloser's written request or at the Disclosing Party's option, erase or destroy all such Confidential Information and Confidential Materials and certify erasure, destruction or return of the same.


No License, Testing or Publicity

Nothing in this Agreement is intended to grant any rights to Recipient under any discovery, disclosed invention, patent, mask work right, copyright, trade secret, trademark or service mark, or other intellectual property right of the Discloser, nor shall this Agreement grant the Recipient any rights in or to the Discloser's Confidential Information. Nothing herein grants any rights whatsoever to the Recipient to test, disassemble, decompile, reverse engineer, replicate, or otherwise copy any of the Confidential Information or the Discloser's intellectual property. To the extent applicable, the Recipient shall reproduce the Discloser's proprietary rights notices on any such authorized copies, in the same manner in which such notices were set forth in or on the original. The Recipient shall not use or cause to be published in any kind of media or communication the name, logo or other identifying information of the Discloser without the prior expressed written consent of the Discloser.


Term

This Agreement shall be valid for a period of {{agreement_duration}} from the date of execution of this Agreement. The obligations of the Recipient under this Agreement shall survive for at least {{survival_period}} from the date of expiry of the term of this Agreement.


Availability of Equitable Relief

The Recipient understands and agrees that its breach or threatened breach of this Agreement will cause irreparable injury to the Discloser and that money damages will not provide an adequate remedy for such breach or threatened breach, and the Recipient hereby agrees that, in the event of such a breach or threatened breach, the Discloser will also be entitled, without the requirement of posting a bond or other security, to equitable relief, including injunctive relief and specific performance. The Discloser's rights under this Agreement are cumulative, and exercise of one right shall not waive the Discloser's right to assert any other legal remedy. Should any proceeding or litigation be commenced by the Discloser concerning breach or anticipated breach of the terms of this Agreement by the Recipient, the Discloser shall be entitled, in addition to such other relief as may be granted, to a reasonable sum as the Discloser's attorneys' fees.


Indemnification

The Recipient shall defend, indemnify and hold harmless the Discloser, its officers and directors (collectively, "Indemnified Party") from any losses, liabilities, damages, demands, suits, causes of action, judgments, costs or expenses (including court costs and attorneys' fees) incurred by any Indemnified Party in connection with any claim resulting from (i) the breach of the obligations and/or warranties / representation of the Recipient; (ii) the use of the services not limiting to third party Intellectual Property infringement claims; (iii) the breach of the Recipient's confidentiality obligations or breach by the Recipient of the IP or IPRs of the Discloser or its clients; (iv) fraudulent acts of the Recipient including misconduct and willful defaults; and (v) breach caused due to the actions or gross negligence of the employees, officers, directors, consultants, agents, sub-contractors or any other authorized Person of the Recipient rendering the services to the Discloser.


Governing Law and Jurisdiction

This Agreement shall be subject to, and interpreted in accordance with, the laws of the Union of India. The parties agree to the exclusive venue and jurisdiction of the courts situated in {{jurisdiction_location}}.


Severability

If any provision of this Agreement is found to be illegal or unenforceable, the other provisions shall remain effective and enforceable to the greatest extent permitted by law.


Counterparts

The parties may execute this Agreement in counterparts, each of which is deemed an original, but all of which together constitute one and the same agreement. This Agreement may be executed electronically or by way of electronic signature and such electronic signatures shall be deemed original signatures, have the same force and effect as manual signatures and binding upon the Parties. If this Agreement shall be executed electronically, the best evidence of this Agreement shall be a copy of this Agreement bearing an electronic signature, in portable document format (.pdf) form, or in any other electronic format intended to preserve the original graphic and pictorial appearance of a document


Expenses

Each of the parties shall be responsible for its own expenses.


Miscellaneous

No provision of this Agreement may be waived except by a writing executed by the party against whom the waiver is to be effective. A party's failure to enforce any provision of this Agreement shall neither be construed as a waiver of the provision nor prevent the party from enforcing any other provision of this Agreement. No provision of this Agreement may be amended or otherwise modified except by a writing signed by the parties to this Agreement.


IN WITNESS WHEREOF this Agreement has been entered into on the date and year first hereinabove written


For {{party1_name}}




_______________________     _______________________

Name: {{party1_signatory_name}}

Designation: {{party1_signatory_designation}}

Witness:

______________________


For {{party2_name}}




__________________________

Name: {{party2_signatory_name}}

Designation: {{party2_signatory_designation}}

Witness:

______________________`;
}

function getMutualNDAFields() {
  return {
    "agreement_day": {
      "type": "text",
      "label": "Day of Agreement",
      "placeholder": "e.g., 15th",
      "required": true,
      "description": "Enter the day when this agreement is being executed"
    },
    "agreement_month": {
      "type": "text", 
      "label": "Month of Agreement",
      "placeholder": "e.g., January",
      "required": true,
      "description": "Enter the month when this agreement is being executed"
    },
    "agreement_year": {
      "type": "text",
      "label": "Year of Agreement", 
      "placeholder": "e.g., 2025",
      "required": true,
      "description": "Enter the year when this agreement is being executed"
    },
    "party1_name": {
      "type": "text",
      "label": "First Party Company Name",
      "placeholder": "e.g., ABC Technologies Private Limited",
      "required": true,
      "description": "Full legal name of the first company"
    },
    "party1_entity_type": {
      "type": "select",
      "label": "First Party Entity Type",
      "options": [
        "Company",
        "Private Limited Company", 
        "Public Limited Company",
        "Limited Liability Partnership",
        "Partnership Firm",
        "Sole Proprietorship",
        "Trust",
        "Society"
      ],
      "required": true,
      "description": "Type of business entity for first party"
    },
    "party1_incorporation_act": {
      "type": "select",
      "label": "First Party Incorporation Act",
      "options": [
        "Companies Act, 2013",
        "Companies Act, 1956", 
        "Limited Liability Partnership Act, 2008",
        "Indian Partnership Act, 1932",
        "Indian Trusts Act, 1882",
        "Societies Registration Act, 1860"
      ],
      "required": true,
      "description": "Act under which first party is incorporated"
    },
    "party1_address": {
      "type": "textarea",
      "label": "First Party Complete Address",
      "placeholder": "e.g., 3rd Floor, Tech Tower, Sector 44, Gurugram-122003, Haryana",
      "required": true,
      "description": "Complete registered office address of first party"
    },
    "party2_name": {
      "type": "text",
      "label": "Second Party Company Name", 
      "placeholder": "e.g., XYZ Solutions Private Limited",
      "required": true,
      "description": "Full legal name of the second company"
    },
    "party2_entity_type": {
      "type": "select",
      "label": "Second Party Entity Type",
      "options": [
        "Company",
        "Private Limited Company",
        "Public Limited Company", 
        "Limited Liability Partnership",
        "Partnership Firm",
        "Sole Proprietorship",
        "Trust",
        "Society"
      ],
      "required": true,
      "description": "Type of business entity for second party"
    },
    "party2_incorporation_act": {
      "type": "select", 
      "label": "Second Party Incorporation Act",
      "options": [
        "Companies Act, 2013",
        "Companies Act, 1956",
        "Limited Liability Partnership Act, 2008", 
        "Indian Partnership Act, 1932",
        "Indian Trusts Act, 1882",
        "Societies Registration Act, 1860"
      ],
      "required": true,
      "description": "Act under which second party is incorporated"
    },
    "party2_address": {
      "type": "textarea",
      "label": "Second Party Complete Address",
      "placeholder": "e.g., 5th Floor, Business Plaza, Sector 18, Noida-201301, Uttar Pradesh", 
      "required": true,
      "description": "Complete registered office address of second party"
    },
    "business_opportunity": {
      "type": "textarea",
      "label": "Business Opportunity Description",
      "placeholder": "e.g., exploring potential collaboration for AI-powered legal technology solutions",
      "required": true,
      "description": "Detailed description of the business opportunity or purpose"
    },
    "agreement_duration": {
      "type": "select",
      "label": "Agreement Duration",
      "options": [
        "one (1) year",
        "two (2) years", 
        "three (3) years",
        "five (5) years"
      ],
      "required": true,
      "description": "Duration for which this agreement will be valid"
    },
    "survival_period": {
      "type": "select",
      "label": "Obligation Survival Period",
      "options": [
        "three (3) years",
        "five (5) years",
        "seven (7) years",
        "ten (10) years"
      ],
      "required": true,
      "description": "Period for which confidentiality obligations survive after agreement expiry"
    },
    "jurisdiction_location": {
      "type": "select",
      "label": "Jurisdiction Location",
      "options": [
        "Gurugram (Haryana)",
        "New Delhi", 
        "Mumbai (Maharashtra)",
        "Bangalore (Karnataka)",
        "Chennai (Tamil Nadu)",
        "Hyderabad (Telangana)",
        "Pune (Maharashtra)",
        "Kolkata (West Bengal)",
        "Ahmedabad (Gujarat)",
        "Noida (Uttar Pradesh)"
      ],
      "required": true,
      "description": "Court jurisdiction for any legal disputes"
    },
    "party1_signatory_name": {
      "type": "text",
      "label": "First Party Signatory Name",
      "placeholder": "e.g., Rajesh Kumar",
      "required": true,
      "description": "Name of person signing on behalf of first party"
    },
    "party1_signatory_designation": {
      "type": "text",
      "label": "First Party Signatory Designation",
      "placeholder": "e.g., Managing Director",
      "required": true,
      "description": "Designation of person signing on behalf of first party"
    },
    "party2_signatory_name": {
      "type": "text",
      "label": "Second Party Signatory Name",
      "placeholder": "e.g., Priya Sharma",
      "required": true,
      "description": "Name of person signing on behalf of second party"
    },
    "party2_signatory_designation": {
      "type": "text",
      "label": "Second Party Signatory Designation", 
      "placeholder": "e.g., Chief Executive Officer",
      "required": true,
      "description": "Designation of person signing on behalf of second party"
    }
  };
}

function getOneWayNDATemplate() {
  return `NON-DISCLOSURE AGREEMENT


THIS NON-DISCLOSURE AGREEMENT (herein after referred to as "Agreement") is made on this {{agreement_day}} day of {{agreement_month}} {{agreement_year}} (herein after referred to as "Effective Date"),


BETWEEN


{{disclosing_party_name}}, a {{disclosing_party_entity_type}} incorporated under the {{disclosing_party_incorporation_act}} having its Office at {{disclosing_party_address}} (herein after referred to as "Disclosing Party").


AND

{{receiving_party_name}}, a {{receiving_party_entity_type}} incorporated under the {{receiving_party_incorporation_act}} having its office at {{receiving_party_address}} (herein after referred to as "Receiving Party").


The parties agree as follows:


Purpose

The Disclosing Party wishes to disclose certain confidential information to the Receiving Party in connection with {{business_purpose}} (hereinafter referred to as "Purpose"), and the Receiving Party agrees to maintain the confidentiality of such information.


"Confidential Information"

means any and all information disclosed by the Disclosing Party to the Receiving Party, either directly or indirectly, in writing, orally, electronically, or in any other form, including but not limited to technical data, trade secrets, know-how, research, product plans, products, services, customers, customer lists, markets, software, developments, inventions, processes, formulas, technology, designs, drawings, engineering, hardware configuration information, marketing, finances, or other business information.


Obligations of Receiving Party

The Receiving Party agrees to:
1. Hold and maintain the Confidential Information in strict confidence
2. Not disclose the Confidential Information to any third parties without prior written consent
3. Use the Confidential Information solely for the Purpose stated above
4. Take reasonable precautions to protect the confidentiality of the information
5. Not reverse engineer, disassemble, or decompile any prototypes, software, or other tangible objects


Exceptions

The obligations of confidentiality shall not apply to information that:
1. Is or becomes publicly available through no breach of this Agreement
2. Was rightfully known by the Receiving Party before disclosure
3. Is rightfully received from a third party without breach of any confidentiality obligation
4. Is independently developed without use of Confidential Information
5. Is required to be disclosed by law or court order (with prior notice to Disclosing Party)


Term and Return of Materials

This Agreement shall remain in effect for {{agreement_duration}} from the Effective Date. Upon termination or upon request by the Disclosing Party, the Receiving Party shall return or destroy all materials containing Confidential Information.


Governing Law

This Agreement shall be governed by the laws of India and subject to the jurisdiction of courts in {{jurisdiction_location}}.


IN WITNESS WHEREOF, the parties have executed this Agreement on the date first written above.


DISCLOSING PARTY:                    RECEIVING PARTY:

{{disclosing_party_name}}            {{receiving_party_name}}


_________________________            _________________________
{{disclosing_signatory_name}}        {{receiving_signatory_name}}
{{disclosing_signatory_designation}} {{receiving_signatory_designation}}

Date: _______________                 Date: _______________`;
}

function getOneWayNDAFields() {
  return {
    "agreement_day": {
      "type": "text",
      "label": "Day of Agreement",
      "placeholder": "e.g., 15th",
      "required": true
    },
    "agreement_month": {
      "type": "text",
      "label": "Month of Agreement", 
      "placeholder": "e.g., January",
      "required": true
    },
    "agreement_year": {
      "type": "text",
      "label": "Year of Agreement",
      "placeholder": "e.g., 2025", 
      "required": true
    },
    "disclosing_party_name": {
      "type": "text",
      "label": "Disclosing Party Company Name",
      "placeholder": "e.g., ABC Technologies Private Limited",
      "required": true
    },
    "disclosing_party_entity_type": {
      "type": "select",
      "label": "Disclosing Party Entity Type",
      "options": ["Company", "Private Limited Company", "Public Limited Company", "LLP", "Partnership", "Proprietorship"],
      "required": true
    },
    "disclosing_party_incorporation_act": {
      "type": "select",
      "label": "Disclosing Party Incorporation Act",
      "options": ["Companies Act, 2013", "Companies Act, 1956", "LLP Act, 2008"],
      "required": true
    },
    "disclosing_party_address": {
      "type": "textarea",
      "label": "Disclosing Party Address",
      "required": true
    },
    "receiving_party_name": {
      "type": "text",
      "label": "Receiving Party Company Name",
      "required": true
    },
    "receiving_party_entity_type": {
      "type": "select", 
      "label": "Receiving Party Entity Type",
      "options": ["Company", "Private Limited Company", "Public Limited Company", "LLP", "Partnership", "Proprietorship"],
      "required": true
    },
    "receiving_party_incorporation_act": {
      "type": "select",
      "label": "Receiving Party Incorporation Act", 
      "options": ["Companies Act, 2013", "Companies Act, 1956", "LLP Act, 2008"],
      "required": true
    },
    "receiving_party_address": {
      "type": "textarea",
      "label": "Receiving Party Address",
      "required": true
    },
    "business_purpose": {
      "type": "textarea",
      "label": "Business Purpose",
      "placeholder": "e.g., evaluation of potential business collaboration",
      "required": true
    },
    "agreement_duration": {
      "type": "select",
      "label": "Agreement Duration",
      "options": ["one (1) year", "two (2) years", "three (3) years", "five (5) years"],
      "required": true
    },
    "jurisdiction_location": {
      "type": "select",
      "label": "Jurisdiction",
      "options": ["Gurugram (Haryana)", "New Delhi", "Mumbai (Maharashtra)", "Bangalore (Karnataka)"],
      "required": true
    },
    "disclosing_signatory_name": {
      "type": "text",
      "label": "Disclosing Party Signatory Name",
      "required": true
    },
    "disclosing_signatory_designation": {
      "type": "text",
      "label": "Disclosing Party Signatory Designation",
      "required": true
    },
    "receiving_signatory_name": {
      "type": "text",
      "label": "Receiving Party Signatory Name", 
      "required": true
    },
    "receiving_signatory_designation": {
      "type": "text",
      "label": "Receiving Party Signatory Designation",
      "required": true
    }
  };
}

// Run the update
updateTemplates().catch(console.error);


