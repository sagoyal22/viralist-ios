// Input validation and sanitization utilities

export const sanitizeInput = (input: string): string => {
  if (!input) return '';
  
  // Remove potential XSS characters and normalize whitespace
  return input
    .trim()
    .replace(/[<>&"']/g, (char) => {
      const entities: { [key: string]: string } = {
        '<': '&lt;',
        '>': '&gt;',
        '&': '&amp;',
        '"': '&quot;',
        "'": '&#x27;'
      };
      return entities[char] || char;
    })
    .replace(/\s+/g, ' '); // Normalize whitespace
};

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password: string): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

export const validateUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

export const sanitizeBusinessName = (name: string): string => {
  return sanitizeInput(name).replace(/[^\w\s&.-]/g, '');
};

export const sanitizeInstagramHandle = (handle: string): string => {
  // Remove @ symbol and sanitize
  const cleanHandle = handle.replace(/^@/, '').toLowerCase();
  return sanitizeInput(cleanHandle).replace(/[^a-z0-9._]/g, '');
};

export const validateFollowerCount = (count: number): boolean => {
  return Number.isInteger(count) && count >= 0 && count <= 1000000000; // Max 1B followers
};

export const sanitizeDescription = (description: string): string => {
  return sanitizeInput(description).substring(0, 1000); // Limit to 1000 chars
};

// Rate limiting utilities
export const createRateLimiter = (maxAttempts: number, windowMs: number) => {
  const attempts = new Map<string, { count: number; resetTime: number }>();
  
  return (key: string): boolean => {
    const now = Date.now();
    const userAttempts = attempts.get(key);
    
    if (!userAttempts || now > userAttempts.resetTime) {
      attempts.set(key, { count: 1, resetTime: now + windowMs });
      return true;
    }
    
    if (userAttempts.count >= maxAttempts) {
      return false;
    }
    
    userAttempts.count++;
    attempts.set(key, userAttempts);
    return true;
  };
};