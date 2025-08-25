import React from 'react';
import { ContactForm } from '@/components/ContactForm';

const Contact = () => {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[800px] mx-auto px-6 py-10">
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold text-black mb-4">
            Feel free to contact us!
          </h1>
          <p className="text-lg text-muted-foreground">
            We'll answer all your questions :)
          </p>
        </div>
        
        <ContactForm />
      </div>
    </div>
  );
};

export default Contact;