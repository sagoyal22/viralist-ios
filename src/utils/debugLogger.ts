// Global debug logger to help track issues
export const debugLog = (message: string, data?: any) => {
  console.log(`🔍 DEBUG: ${message}`, data || '');
  
  // Also try to show alerts if console isn't visible
  if (message.includes('APPROVE') || message.includes('ERROR')) {
    try {
      // Show a brief visual indicator
      const indicator = document.createElement('div');
      indicator.style.position = 'fixed';
      indicator.style.top = '10px';
      indicator.style.right = '10px';
      indicator.style.background = message.includes('ERROR') ? 'red' : 'green';
      indicator.style.color = 'white';
      indicator.style.padding = '8px';
      indicator.style.borderRadius = '4px';
      indicator.style.zIndex = '9999';
      indicator.style.fontSize = '12px';
      indicator.textContent = message;
      document.body.appendChild(indicator);
      
      setTimeout(() => {
        document.body.removeChild(indicator);
      }, 3000);
    } catch (e) {
      console.error('Debug indicator failed:', e);
    }
  }
};

// Add to window for testing
if (typeof window !== 'undefined') {
  (window as any).debugLog = debugLog;
}