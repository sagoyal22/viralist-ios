import { supabase } from "@/integrations/supabase/client";

// Test function to manually trigger approval email
export const testApprovalEmail = async () => {
  try {
    console.log('Testing approval email function...');
    
    const { data: response, error } = await supabase.functions.invoke('send-approval-email', {
      body: {
        type: 'task_approved',
        influencerId: 'f806992f-070a-4a1e-b040-d9377dccb943', // Saniya's user ID
        taskId: 'c7f03e5a-7afd-4bc3-913a-be5e9f403572' // Latest task ID
      }
    });

    if (error) {
      console.error('Email function error:', error);
      return { success: false, error: error.message };
    } else {
      console.log('Email function response:', response);
      return { success: true, data: response };
    }
  } catch (error) {
    console.error('Email function call failed:', error);
    return { success: false, error: (error as Error).message };
  }
};

// Add this to window for testing in console
if (typeof window !== 'undefined') {
  (window as any).testApprovalEmail = testApprovalEmail;
}